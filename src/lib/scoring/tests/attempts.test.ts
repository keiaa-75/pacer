import { describe, it, expect } from 'vitest';
import { scoreActivity } from '../engine';
import type { TestConfig, StudentContext } from '../types';
import sprintConfig from '../configs/tests/sprint.json';
import tTestConfig from '../configs/tests/t-test.json';
import verticalJumpConfig from '../configs/tests/vertical-jump.json';
import sitAndReachConfig from '../configs/tests/sit-and-reach.json';
import medicineBallConfig from '../configs/tests/medicine-ball.json';

const sprint = sprintConfig as TestConfig;
const tTest = tTestConfig as TestConfig;
const verticalJump = verticalJumpConfig as TestConfig;
const sitAndReach = sitAndReachConfig as TestConfig;
const medicineBall = medicineBallConfig as TestConfig;

const male25: StudentContext = {
  sex: 'male',
  dateOfBirth: new Date(2001, 5, 15),
  assessmentDate: new Date(2027, 0, 2),
};

describe('Attempt selection (rulings 4.6)', () => {
  describe('Best = minimum for lower-is-better tests', () => {
    it('Sprint: best of [6.10, 5.90, 6.20] → 5.90', () => {
      const r = scoreActivity(sprint, { values: [6.10, 5.90, 6.20] }, male25);
      expect(r.selectedValue).toBe(5.90);
      expect(r.classification).toBe('Average');
      expect(r.points).toBe(3);
    });

    it('T-Test: best of [10.5, 10.2, 10.8] → 10.2', () => {
      const r = scoreActivity(tTest, { values: [10.5, 10.2, 10.8] }, male25);
      expect(r.selectedValue).toBe(10.2);
      expect(r.classification).toBe('Good');
      expect(r.points).toBe(5);
    });
  });

  describe('Best = maximum for higher-is-better tests', () => {
    it('Vertical Jump: best of [45, 52, 48] → 52', () => {
      const r = scoreActivity(verticalJump, { values: [45, 52, 48] }, male25);
      expect(r.selectedValue).toBe(52);
      expect(r.classification).toBe('Above Average');
      expect(r.points).toBe(4);
    });

    it('Sit and Reach: best of [15, 18, 16] → 18', () => {
      const r = scoreActivity(sitAndReach, { values: [15, 18, 16] }, male25);
      expect(r.selectedValue).toBe(18);
      expect(r.classification).toBe('Excellent');
      expect(r.points).toBe(5);
    });
  });

  describe('Medicine Ball — exactly 3 attempts, best selected', () => {
    it('best of [7.5, 7.8, 7.6] (men) → 7.8 → Excellent', () => {
      const r = scoreActivity(medicineBall, { values: [7.5, 7.8, 7.6] }, male25);
      expect(r.selectedValue).toBe(7.8);
      expect(r.classification).toBe('Excellent');
      expect(r.points).toBe(6);
    });
  });

  describe('Single attempt', () => {
    it('Sprint with one attempt uses that value', () => {
      const r = scoreActivity(sprint, { values: [5.84] }, male25);
      expect(r.selectedValue).toBe(5.84);
      expect(r.classification).toBe('Fastest');
      expect(r.points).toBe(5);
    });
  });
});