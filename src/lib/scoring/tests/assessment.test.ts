import { describe, it, expect } from 'vitest';
import { scoreAssessment } from '../assessment';
import { loadTestConfig, loadAssessmentPlan, loadGradingScale } from '../config-loader';
import type { TestConfig, AssessmentPlan, GradingScale, StudentContext, RawActivityInput } from '../types';

import bmiJson from '../configs/tests/bmi.json';
import stepTestJson from '../configs/tests/step-test.json';
import sitAndReachJson from '../configs/tests/sit-and-reach.json';
import backExtensionJson from '../configs/tests/back-extension.json';
import zipperJson from '../configs/tests/zipper.json';
import pushUpJson from '../configs/tests/push-up.json';
import sitUpJson from '../configs/tests/sit-up.json';
import squatJson from '../configs/tests/squat.json';
import lowPlankingJson from '../configs/tests/low-planking.json';

import healthRelatedPlanJson from '../configs/plans/health-related.json';
import lowPlankingPlanJson from '../configs/plans/low-planking.json';
import overallGradingJson from '../configs/grading/overall-grading.json';

const configs: Map<string, TestConfig> = new Map();
for (const json of [bmiJson, stepTestJson, sitAndReachJson, backExtensionJson, zipperJson, pushUpJson, sitUpJson, squatJson, lowPlankingJson]) {
  const c = loadTestConfig(json);
  configs.set(c.id, c);
}

const healthPlan = loadAssessmentPlan(healthRelatedPlanJson);
const lowPlankingPlan = loadAssessmentPlan(lowPlankingPlanJson);
const gradingScale = loadGradingScale(overallGradingJson);

const male25: StudentContext = {
  sex: 'male',
  dateOfBirth: new Date(2001, 5, 15),
  assessmentDate: new Date(2027, 0, 2),
};

describe('Assessment completeness and overall grading', () => {
  describe('Complete health-related assessment', () => {
    it('scores all 8 activities and computes overall grade', () => {
      const inputs = new Map<string, RawActivityInput>([
        ['bmi', { weight: 70, height: 1.75 }],
        ['step-test', { value: 100 }],
        ['sit-and-reach', { values: [15] }],
        ['back-extension', { values: [25] }],
        ['zipper', { left: 3, right: 2 }],
        ['push-up', { value: 30, variation: 'standard' }],
        ['sit-up', { value: 35 }],
        ['squat', { value: 28 }],
      ]);

      const result = scoreAssessment(healthPlan, configs, inputs, male25, gradingScale, 'student-1');

      expect(result.status).toBe('complete');
      expect(result.activities.length).toBe(8);
      expect(result.missingActivities).toEqual([]);
      expect(result.invalidActivities).toEqual([]);
      expect(result.overall).not.toBeNull();

      // Verify each activity scored correctly
      const byTestId = Object.fromEntries(result.activities.map(a => [a.testId, a]));
      expect(byTestId['bmi'].points).toBe(5); // Normal
      expect(byTestId['step-test'].points).toBe(3); // Average
      expect(byTestId['sit-and-reach'].points).toBe(4); // Good
      expect(byTestId['back-extension'].points).toBe(4); // Good
      expect(byTestId['zipper'].points).toBe(3); // Good
      expect(byTestId['push-up'].points).toBe(4); // Above Average
      expect(byTestId['sit-up'].points).toBe(3); // Average
      expect(byTestId['squat'].points).toBe(3); // Average

      // Total: 5+3+4+4+3+4+3+3 = 29 / 8 = 3.625 → rounds to 4 → Above Average
      expect(result.overall!.roundedPoints).toBe(4);
      expect(result.overall!.rating).toBe('Above Average');
      expect(result.overall!.gradeRange).toBe('92-94');
      expect(result.overall!.equivalent).toBe(1.50);
    });
  });

  describe('Low Planking exclusion (ruling 5.3)', () => {
    it('Low Planking does not contribute to grade or denominator', () => {
      const inputs = new Map<string, RawActivityInput>([
        ['low-planking', { value: 45 }],
      ]);

      const result = scoreAssessment(lowPlankingPlan, configs, inputs, male25, gradingScale, 'student-2');

      expect(result.status).toBe('complete');
      expect(result.activities.length).toBe(1);
      expect(result.activities[0].status).toBe('ungraded');
      expect(result.activities[0].points).toBeNull();
      expect(result.activities[0].classification).toBeNull();
      expect(result.activities[0].selectedValue).toBe(45);
      // Overall is null because there are no scored activities
      expect(result.overall).toBeNull();
    });
  });

  describe('Incomplete assessment (ruling 5.4)', () => {
    it('missing required activity marks assessment incomplete, no overall grade', () => {
      const inputs = new Map<string, RawActivityInput>([
        // BMI is missing
        ['step-test', { value: 100 }],
        ['sit-and-reach', { values: [15] }],
        ['back-extension', { values: [25] }],
        ['zipper', { left: 3, right: 2 }],
        ['push-up', { value: 30, variation: 'standard' }],
        ['sit-up', { value: 35 }],
        ['squat', { value: 28 }],
      ]);

      const result = scoreAssessment(healthPlan, configs, inputs, male25, gradingScale, 'student-3');

      expect(result.status).toBe('incomplete');
      expect(result.missingActivities).toContain('bmi');
      expect(result.overall).toBeNull();
    });
  });

  describe('Overall grade rounding — halves round up (ruling 5.6)', () => {
    it('average 3.5 → rounds to 4 → Above Average', () => {
      // Construct inputs that sum to 28 / 8 = 3.5
      const inputs = new Map<string, RawActivityInput>([
        ['bmi', { weight: 70, height: 1.75 }], // Normal = 5
        ['step-test', { value: 100 }], // Average = 3
        ['sit-and-reach', { values: [15] }], // Good = 4
        ['back-extension', { values: [25] }], // Good = 4
        ['zipper', { left: 3, right: 2 }], // Good = 3
        ['push-up', { value: 29, variation: 'standard' }], // Average = 3
        ['sit-up', { value: 35 }], // Average = 3
        ['squat', { value: 28 }], // Average = 3
      ]);

      const result = scoreAssessment(healthPlan, configs, inputs, male25, gradingScale, 'student-4');

      // 5+3+4+4+3+3+3+3 = 28 / 8 = 3.5 → rounds up to 4
      expect(result.overall!.averagePoints).toBe(3.5);
      expect(result.overall!.roundedPoints).toBe(4);
      expect(result.overall!.rating).toBe('Above Average');
    });
  });

  describe('All 7 overall ratings', () => {
    it.each([
      { avg: 6, rating: 'Excellent', gradeRange: '98-100', equivalent: 1.00 },
      { avg: 5, rating: 'Very Good', gradeRange: '95-97', equivalent: 1.25 },
      { avg: 4, rating: 'Above Average', gradeRange: '92-94', equivalent: 1.50 },
      { avg: 3, rating: 'Average', gradeRange: '88-91', equivalent: 1.75 },
      { avg: 2, rating: 'Below Average', gradeRange: '84-87', equivalent: 2.00 },
      { avg: 1, rating: 'Poor', gradeRange: '80-83', equivalent: 2.25 },
      { avg: 0, rating: 'Very Poor', gradeRange: '76-79', equivalent: 2.50 },
    ])('rounded $avg → $rating ($gradeRange, $equivalent)', ({ avg, rating, gradeRange, equivalent }) => {
      const entry = gradingScale.scale.find(s => s.roundedPoints === avg);
      expect(entry).toBeDefined();
      expect(entry!.rating).toBe(rating);
      expect(entry!.gradeRange).toBe(gradeRange);
      expect(entry!.equivalent).toBe(equivalent);
    });
  });

  describe('Reproducibility (ruling 6.4)', () => {
    it('same input + same config version produces identical output', () => {
      const inputs = new Map<string, RawActivityInput>([
        ['bmi', { weight: 70, height: 1.75 }],
        ['step-test', { value: 100 }],
        ['sit-and-reach', { values: [15] }],
        ['back-extension', { values: [25] }],
        ['zipper', { left: 3, right: 2 }],
        ['push-up', { value: 30, variation: 'standard' }],
        ['sit-up', { value: 35 }],
        ['squat', { value: 28 }],
      ]);

      const result1 = scoreAssessment(healthPlan, configs, inputs, male25, gradingScale, 'student-5');
      const result2 = scoreAssessment(healthPlan, configs, inputs, male25, gradingScale, 'student-5');

      expect(result1.overall).toEqual(result2.overall);
      expect(result1.activities.map(a => a.points)).toEqual(result2.activities.map(a => a.points));
      expect(result1.configVersion).toBe(result2.configVersion);

      // Verify config version is attached to each activity
      for (const activity of result1.activities) {
        expect(activity.configVersion).toBe(configs.get(activity.testId)!.configVersion);
      }
    });
  });
});