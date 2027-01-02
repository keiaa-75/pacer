import { describe, it, expect } from 'vitest';
import { scoreActivity } from '../engine';
import type { TestConfig, StudentContext } from '../types';
import pushUpConfig from '../configs/tests/push-up.json';

const config = pushUpConfig as TestConfig;

// A 25-year-old male and a 25-year-old female, assessed on 2027-01-02.
const maleStudent: StudentContext = {
  sex: 'male',
  dateOfBirth: new Date(2001, 5, 15), // June 15, 2001 → age 25 on Jan 2, 2027
  assessmentDate: new Date(2027, 0, 2),
};

const femaleStudent: StudentContext = {
  sex: 'female',
  dateOfBirth: new Date(2001, 5, 15),
  assessmentDate: new Date(2027, 0, 2),
};

describe('Push-Up variation handling', () => {
  describe('Men — standard only', () => {
    it('scores a male standard push-up against the male/standard/20-29 table', () => {
      // 30 reps for a 25-year-old man → Above Average (30-39), 4 points
      const result = scoreActivity(
        config,
        { value: 30, variation: 'standard' },
        maleStudent
      );
      expect(result.status).toBe('scored');
      expect(result.classification).toBe('Above Average');
      expect(result.points).toBe(4);
      expect(result.auditTrail.variationUsed).toBe('standard');
    });

    it('rejects a male modified push-up as invalid', () => {
      const result = scoreActivity(
        config,
        { value: 25, variation: 'modified' },
        maleStudent
      );
      expect(result.status).toBe('invalid');
      expect(result.error).toMatch(/not permitted for men/i);
    });

    it('rejects a male push-up with no variation specified', () => {
      const result = scoreActivity(config, { value: 25 }, maleStudent);
      expect(result.status).toBe('invalid');
      expect(result.error).toMatch(/requires a "variation" field/i);
    });
  });

  describe('Women — standard or modified', () => {
    it('scores a female standard push-up against the female/standard/20-29 table', () => {
      // 20 reps for a 25-year-old woman → Above Average (14-23), 4 points
      const result = scoreActivity(
        config,
        { value: 20, variation: 'standard' },
        femaleStudent
      );
      expect(result.status).toBe('scored');
      expect(result.classification).toBe('Above Average');
      expect(result.points).toBe(4);
      expect(result.auditTrail.variationUsed).toBe('standard');
    });

    it('scores a female modified push-up against the female/modified/20-29 table', () => {
      // 20 reps for a 25-year-old woman modified → Above Average (23-29)? No, 20 is Average (12-22), 3 points
      const result = scoreActivity(
        config,
        { value: 20, variation: 'modified' },
        femaleStudent
      );
      expect(result.status).toBe('scored');
      expect(result.classification).toBe('Average');
      expect(result.points).toBe(3);
      expect(result.auditTrail.variationUsed).toBe('modified');
    });

    it('rejects a female push-up with no variation specified', () => {
      const result = scoreActivity(config, { value: 20 }, femaleStudent);
      expect(result.status).toBe('invalid');
      expect(result.error).toMatch(/requires a "variation" field/i);
    });
  });

  describe('Age fallback with variation', () => {
    it('uses the 60-65 band for a 70-year-old man (age 66+ fallback)', () => {
      const oldMale: StudentContext = {
        sex: 'male',
        dateOfBirth: new Date(1956, 0, 1), // Jan 1, 1956 → age 71 on Jan 2, 2027
        assessmentDate: new Date(2027, 0, 2),
      };
      // 20 reps for a 71-year-old man → Above Average (17-23), 4 points
      const result = scoreActivity(
        config,
        { value: 20, variation: 'standard' },
        oldMale
      );
      expect(result.status).toBe('scored');
      expect(result.classification).toBe('Above Average');
      expect(result.points).toBe(4);
      expect(result.auditTrail.ageUsed).toBe(71);
      expect(result.auditTrail.normGroupMatched).toContain('age=60-65');
    });
  });
});