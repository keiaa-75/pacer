import { describe, it, expect } from 'vitest';
import { scoreActivity } from '../engine';
import type { TestConfig, StudentContext } from '../types';
import stepTestConfig from '../configs/tests/step-test.json';
import sitUpConfig from '../configs/tests/sit-up.json';
import pushUpConfig from '../configs/tests/push-up.json';
import squatConfig from '../configs/tests/squat.json';

const stepTest = stepTestConfig as TestConfig;
const sitUp = sitUpConfig as TestConfig;
const pushUp = pushUpConfig as TestConfig;
const squat = squatConfig as TestConfig;

describe('Age-band boundaries and fallbacks (rulings 3.5)', () => {
  describe('Step Test — age 65 belongs to 56–65 band', () => {
    const female65: StudentContext = {
      sex: 'female',
      dateOfBirth: new Date(1961, 5, 15),
      assessmentDate: new Date(2027, 0, 2),
    };

    it('age 65 uses the 56–65 band (not 66+)', () => {
      // 56-65 band: Excellent <95, Good 95-104
      // 66+ band: Excellent <90, Good 90-102
      // 94 bpm → Excellent in 56-65 band, Good in 66+ band
      const r = scoreActivity(stepTest, { value: 94 }, female65);
      expect(r.classification).toBe('Excellent');
      expect(r.points).toBe(6);
      expect(r.auditTrail.ageUsed).toBe(65);
    });
  });

  describe('Step Test — age 66 uses 66+ band', () => {
    const female66: StudentContext = {
      sex: 'female',
      dateOfBirth: new Date(1960, 5, 15),
      assessmentDate: new Date(2027, 0, 2),
    };

    it('age 66 uses the 66+ band', () => {
      // 66+ band: Excellent <90, Good 90-102
      const r = scoreActivity(stepTest, { value: 94 }, female66);
      expect(r.classification).toBe('Good');
      expect(r.points).toBe(5);
      expect(r.auditTrail.ageUsed).toBe(66);
    });
  });

  describe('Sit-Up — age 65 belongs to 56–65 band', () => {
    const male65: StudentContext = {
      sex: 'male',
      dateOfBirth: new Date(1961, 5, 15),
      assessmentDate: new Date(2027, 0, 2),
    };

    it('age 65 uses the 56–65 band', () => {
      // 56-65 band: Excellent >31, Good 25-31
      const r = scoreActivity(sitUp, { value: 31 }, male65);
      expect(r.classification).toBe('Good');
      expect(r.points).toBe(5);
    });
  });

  describe('Push-Up — age 66+ uses 60–65 band (ruling 3.5)', () => {
    const male70: StudentContext = {
      sex: 'male',
      dateOfBirth: new Date(1956, 5, 15),
      assessmentDate: new Date(2027, 0, 2),
    };

    it('age 70 uses the 60–65 band', () => {
      // 60-65 band: Excellent >30, Good 24-30, Above Average 17-23
      const r = scoreActivity(pushUp, { value: 20, variation: 'standard' }, male70);
      expect(r.classification).toBe('Above Average');
      expect(r.points).toBe(4);
      expect(r.auditTrail.ageUsed).toBe(70);
      expect(r.auditTrail.normGroupMatched).toContain('age=60-65');
    });
  });

  describe('Squat — age 66+ uses 60+ band (native)', () => {
    const male70: StudentContext = {
      sex: 'male',
      dateOfBirth: new Date(1956, 5, 15),
      assessmentDate: new Date(2027, 0, 2),
    };

    it('age 70 uses the 60+ band', () => {
      // 60+ band: Excellent >23, Good 21-23
      const r = scoreActivity(squat, { value: 23 }, male70);
      expect(r.classification).toBe('Good');
      expect(r.points).toBe(5);
    });
  });

  describe('Youngest-band fallback (ruling 3.5)', () => {
    const male16: StudentContext = {
      sex: 'male',
      dateOfBirth: new Date(2010, 5, 15),
      assessmentDate: new Date(2027, 0, 2),
    };

    it('age 16 (below youngest band 18) uses 18–25 band for Step Test', () => {
      // 18-25 band: Excellent <79, Good 79-89
      const r = scoreActivity(stepTest, { value: 85 }, male16);
      expect(r.classification).toBe('Good');
      expect(r.points).toBe(5);
      expect(r.auditTrail.ageUsed).toBe(16);
    });

    it('age 16 uses 17–19 band for Push-Up (youngest available)', () => {
      // 17-19 band: Excellent >56, Good 47-56
      const r = scoreActivity(pushUp, { value: 50, variation: 'standard' }, male16);
      expect(r.classification).toBe('Good');
      expect(r.points).toBe(5);
    });
  });
});