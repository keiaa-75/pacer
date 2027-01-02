import { describe, it, expect } from 'vitest';
import { 
  TestConfigSchema, 
  AssessmentPlanSchema, 
  GradingScaleSchema,
  validateNormRanges,
  validateNormGroups,
  validatePointMappings
} from '../validation';
import type { TestConfig } from '../types';

// Import all test configurations
import bmi from '../tests/bmi.json';
import stepTest from '../tests/step-test.json';
import sitAndReach from '../tests/sit-and-reach.json';
import backExtension from '../tests/back-extension.json';
import zipper from '../tests/zipper.json';
import pushUp from '../tests/push-up.json';
import sitUp from '../tests/sit-up.json';
import squat from '../tests/squat.json';
import beepTest from '../tests/beep-test.json';
import sprint from '../tests/sprint.json';
import tTest from '../tests/t-test.json';
import verticalJump from '../tests/vertical-jump.json';
import medicineBall from '../tests/medicine-ball.json';
import lowPlanking from '../tests/low-planking.json';

// Import assessment plans
import healthRelatedPlan from '../plans/health-related.json';
import skillRelatedCspearPlan from '../plans/skill-related-cspear.json';
import skillRelatedNonCspearPlan from '../plans/skill-related-non-cspear.json';
import lowPlankingPlan from '../plans/low-planking.json';

// Import grading scale
import overallGrading from '../grading/overall-grading.json';

describe('Test Configuration Validation', () => {
  const allTests: Array<{ name: string; config: TestConfig }> = [
    { name: 'BMI', config: bmi as TestConfig },
    { name: 'Step Test', config: stepTest as TestConfig },
    { name: 'Sit and Reach', config: sitAndReach as TestConfig },
    { name: 'Back Extension', config: backExtension as TestConfig },
    { name: 'Zipper', config: zipper as TestConfig },
    { name: 'Push-Up', config: pushUp as TestConfig },
    { name: 'Sit-Up', config: sitUp as TestConfig },
    { name: 'Squat', config: squat as TestConfig },
    { name: 'Beep Test', config: beepTest as TestConfig },
    { name: 'Sprint', config: sprint as TestConfig },
    { name: 'T-Test', config: tTest as TestConfig },
    { name: 'Vertical Jump', config: verticalJump as TestConfig },
    { name: 'Medicine Ball', config: medicineBall as TestConfig },
    { name: 'Low Planking', config: lowPlanking as TestConfig }
  ];

  describe('Schema Validation', () => {
    for (const { name, config } of allTests) {
      it(`${name} should pass schema validation`, () => {
        const result = TestConfigSchema.safeParse(config);
        if (!result.success) {
          console.error(`${name} validation errors:`, result.error.issues);
        }
        expect(result.success).toBe(true);
      });
    }
  });

  describe('Unique IDs', () => {
    it('all test IDs should be unique', () => {
      const ids = allTests.map(t => t.config.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  describe('Norm Range Validation', () => {
    for (const { name, config } of allTests) {
      if (config.norms.length > 0) {
        it(`${name} should have valid norm ranges`, () => {
          for (const normGroup of config.norms) {
            const result = validateNormRanges(normGroup.ranges);
            if (result.warnings.length > 0) {
              console.warn(`${name} norm range warnings:`, result.warnings);
            }
            expect(result.success).toBe(true);
          }
        });
      }
    }
  });

  describe('Age Band Validation', () => {
    const testsWithAgeBands = allTests.filter(t => t.config.contextDimensions.age);
    
    for (const { name, config } of testsWithAgeBands) {
      it(`${name} should have valid age bands`, () => {
        const result = validateNormGroups(config.norms);
        if (result.warnings.length > 0) {
          console.warn(`${name} age band warnings:`, result.warnings);
        }
        expect(result.success).toBe(true);
      });
    }
  });

  describe('Point Mapping Validation', () => {
    for (const { name, config } of allTests) {
      it(`${name} should have valid point mappings`, () => {
        const classifications = new Set<string>();
        for (const normGroup of config.norms) {
          for (const range of normGroup.ranges) {
            classifications.add(range.classification);
          }
        }
        
        const result = validatePointMappings(
          Array.from(classifications),
          config.points,
          config.inclusion.default
        );
        
        if (result.warnings.length > 0) {
          console.warn(`${name} point mapping warnings:`, result.warnings);
        }
        expect(result.success).toBe(true);
      });
    }
  });

  describe('Special Cases', () => {
    it('Low Planking should be ungraded with no points', () => {
      expect(lowPlanking.inclusion.default).toBe('ungraded');
      expect(Object.keys(lowPlanking.points).length).toBe(0);
      expect(lowPlanking.norms.length).toBe(0);
    });

    it('Beep Test should have structured input with reduction strategy', () => {
      expect(beepTest.inputShape).toBe('structured');
      expect(beepTest.inputReduction).toBeDefined();
      expect(beepTest.inputReduction?.strategy).toBe('beep-test-completed-level');
    });

    it('Zipper should have paired input with composite aggregation', () => {
      expect(zipper.inputShape).toBe('paired');
      expect(zipper.compositeAggregation).toBeDefined();
      expect(zipper.compositeAggregation?.dimensions).toContain('left');
      expect(zipper.compositeAggregation?.dimensions).toContain('right');
    });

    it('Medicine Ball should have exactly 3 attempts', () => {
      expect(medicineBall.attempts?.min).toBe(3);
      expect(medicineBall.attempts?.max).toBe(3);
    });

    it('Sprint should be lower-is-better', () => {
      expect(sprint.performanceDirection).toBe('lower');
    });

    it('Push-Up should have variation dimension', () => {
      expect(pushUp.contextDimensions.variation).toBeDefined();
      expect(pushUp.contextDimensions.variation).toContain('standard');
      expect(pushUp.contextDimensions.variation).toContain('modified');
    });
  });

  describe('Low Planking (ungraded, no norms)', () => {
    it('should pass schema validation without classificationOrder entries', () => {
      const result = TestConfigSchema.safeParse(lowPlanking);
      if (!result.success) {
        console.error('Low Planking validation errors:', result.error.issues);
      }
      expect(result.success).toBe(true);
    });

    it('should have empty norms, classificationOrder, and points', () => {
      expect(lowPlanking.norms.length).toBe(0);
      expect(lowPlanking.classificationOrder.length).toBe(0);
      expect(Object.keys(lowPlanking.points).length).toBe(0);
    });

    it('should be marked as ungraded', () => {
      expect(lowPlanking.inclusion.default).toBe('ungraded');
    });

    it('should score as ungraded in the engine', async () => {
      const { scoreActivity } = await import('../../engine');
      const student = {
        sex: 'male' as const,
        dateOfBirth: new Date(2005, 0, 1),
        assessmentDate: new Date(2027, 0, 2),
      };
      const result = scoreActivity(
        lowPlanking as any,
        { value: 45 },
        student
      );
      expect(result.status).toBe('ungraded');
      expect(result.classification).toBeNull();
      expect(result.points).toBeNull();
      expect(result.selectedValue).toBe(45);
    });
  });
});

describe('Assessment Plan Validation', () => {
  const allPlans = [
    { name: 'Health-Related', config: healthRelatedPlan },
    { name: 'Skill-Related CSPEAR', config: skillRelatedCspearPlan },
    { name: 'Skill-Related Non-CSPEAR', config: skillRelatedNonCspearPlan },
    { name: 'Low Planking', config: lowPlankingPlan }
  ];

  describe('Schema Validation', () => {
    for (const { name, config } of allPlans) {
      it(`${name} plan should pass schema validation`, () => {
        const result = AssessmentPlanSchema.safeParse(config);
        if (!result.success) {
          console.error(`${name} plan validation errors:`, result.error.issues);
        }
        expect(result.success).toBe(true);
      });
    }
  });

  describe('Activity References', () => {
    it('all plan activities should reference valid test IDs', () => {
      const validTestIds = new Set([
        'bmi', 'step-test', 'sit-and-reach', 'back-extension', 'zipper',
        'push-up', 'sit-up', 'squat', 'beep-test', 'sprint', 't-test',
        'vertical-jump', 'medicine-ball', 'low-planking'
      ]);

      for (const { name, config } of allPlans) {
        for (const activity of config.activities) {
          expect(validTestIds.has(activity.testId)).toBe(true);
        }
      }
    });
  });
});

describe('Grading Scale Validation', () => {
  it('overall grading should pass schema validation', () => {
    const result = GradingScaleSchema.safeParse(overallGrading);
    if (!result.success) {
      console.error('Grading scale validation errors:', result.error.issues);
    }
    expect(result.success).toBe(true);
  });

  it('grading scale should have 7 levels (0-6 points)', () => {
    expect(overallGrading.scale.length).toBe(7);
    const points = overallGrading.scale.map(s => s.roundedPoints).sort((a, b) => a - b);
    expect(points).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('grading scale should include Very Poor', () => {
    const ratings = overallGrading.scale.map(s => s.rating);
    expect(ratings).toContain('Very Poor');
  });
});

describe('Cross-Configuration Consistency', () => {
  it('all health-related tests should be in health-related plan', () => {
    const healthRelatedTests = [
      'bmi', 'step-test', 'sit-and-reach', 'back-extension', 'zipper',
      'push-up', 'sit-up', 'squat'
    ];
    
    const planTestIds = healthRelatedPlan.activities.map(a => a.testId);
    
    for (const testId of healthRelatedTests) {
      expect(planTestIds).toContain(testId);
    }
  });

  it('all skill-related tests should be in skill-related plans', () => {
    const skillRelatedTests = [
      'beep-test', 'sprint', 't-test', 'vertical-jump', 'medicine-ball'
    ];
    
    const cspearTestIds = skillRelatedCspearPlan.activities.map(a => a.testId);
    const nonCspearTestIds = skillRelatedNonCspearPlan.activities.map(a => a.testId);
    
    for (const testId of skillRelatedTests) {
      expect(cspearTestIds).toContain(testId);
      expect(nonCspearTestIds).toContain(testId);
    }
  });
});