import { describe, it, expect } from 'vitest';
import { scoreActivity } from '../engine';
import type { TestConfig, StudentContext } from '../types';
import beepTestConfig from '../configs/tests/beep-test.json';
import stepTestConfig from '../configs/tests/step-test.json';
import medicineBallConfig from '../configs/tests/medicine-ball.json';

const beepTest = beepTestConfig as TestConfig;
const stepTest = stepTestConfig as TestConfig;
const medicineBall = medicineBallConfig as TestConfig;

const male25: StudentContext = {
  sex: 'male',
  dateOfBirth: new Date(2001, 5, 15),
  assessmentDate: new Date(2027, 0, 2),
};

const female25: StudentContext = {
  sex: 'female',
  dateOfBirth: new Date(2001, 5, 15),
  assessmentDate: new Date(2027, 0, 2),
};

describe('Specialized strategies', () => {
  describe('Beep Test — completed-level reduction (ruling 4.2)', () => {
    it('level 7, shuttle 3 → classified as level 7 (not 7.3 or 7.15)', () => {
      const r = scoreActivity(beepTest, { level: 7, shuttle: 3 }, male25);
      expect(r.selectedValue).toBe(7);
      expect(r.classification).toBe('Average');
      expect(r.points).toBe(3);
    });

    it('level 13, shuttle 5 → classified as level 13 → Very Good', () => {
      const r = scoreActivity(beepTest, { level: 13, shuttle: 5 }, male25);
      expect(r.selectedValue).toBe(13);
      expect(r.classification).toBe('Very Good');
      expect(r.points).toBe(5);
    });

    it('level 14, shuttle 1 → classified as level 14 → Excellent', () => {
      const r = scoreActivity(beepTest, { level: 14, shuttle: 1 }, male25);
      expect(r.selectedValue).toBe(14);
      expect(r.classification).toBe('Excellent');
      expect(r.points).toBe(6);
    });

    it('raw level/shuttle detail is preserved in audit trail', () => {
      const r = scoreActivity(beepTest, { level: 9, shuttle: 4 }, male25);
      expect(r.auditTrail.rawInput).toEqual({ level: 9, shuttle: 4 });
    });
  });

  describe('Step Test — post-test pulse used, pre-test pulse ignored (ruling 3.1)', () => {
    it('post-test pulse 100 bpm (men 18-25) → Average', () => {
      const r = scoreActivity(stepTest, { value: 100 }, male25);
      expect(r.classification).toBe('Average');
      expect(r.points).toBe(3);
    });

    it('post-test pulse 78 bpm (men 18-25) → Excellent', () => {
      const r = scoreActivity(stepTest, { value: 78 }, male25);
      expect(r.classification).toBe('Excellent');
      expect(r.points).toBe(6);
    });

    it('post-test pulse 129 bpm (men 18-25) → Very Poor', () => {
      const r = scoreActivity(stepTest, { value: 129 }, male25);
      expect(r.classification).toBe('Very Poor');
      expect(r.points).toBe(0);
    });
  });

  describe('Medicine Ball — women controlling mean is 5.54 m (ruling 4.4)', () => {
    it('women 5.54 m exactly → Average (3 pts)', () => {
      const r = scoreActivity(medicineBall, { values: [5.54] }, female25);
      expect(r.classification).toBe('Average');
      expect(r.points).toBe(3);
    });

    it('women 5.55 m → Excellent (6 pts)', () => {
      const r = scoreActivity(medicineBall, { values: [5.55] }, female25);
      expect(r.classification).toBe('Excellent');
      expect(r.points).toBe(6);
    });

    it('women 5.53 m → Below Average (1 pt)', () => {
      const r = scoreActivity(medicineBall, { values: [5.53] }, female25);
      expect(r.classification).toBe('Below Average');
      expect(r.points).toBe(1);
    });
  });
});