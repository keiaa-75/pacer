import { describe, it, expect } from 'vitest';
import { scoreActivity } from '../engine';
import type { TestConfig, StudentContext } from '../types';

import bmiConfig from '../configs/tests/bmi.json';
import stepTestConfig from '../configs/tests/step-test.json';
import sitAndReachConfig from '../configs/tests/sit-and-reach.json';
import backExtensionConfig from '../configs/tests/back-extension.json';
import zipperConfig from '../configs/tests/zipper.json';
import pushUpConfig from '../configs/tests/push-up.json';
import sitUpConfig from '../configs/tests/sit-up.json';
import squatConfig from '../configs/tests/squat.json';
import beepTestConfig from '../configs/tests/beep-test.json';
import sprintConfig from '../configs/tests/sprint.json';
import tTestConfig from '../configs/tests/t-test.json';
import verticalJumpConfig from '../configs/tests/vertical-jump.json';
import medicineBallConfig from '../configs/tests/medicine-ball.json';

const bmi = bmiConfig as TestConfig;
const stepTest = stepTestConfig as TestConfig;
const sitAndReach = sitAndReachConfig as TestConfig;
const backExtension = backExtensionConfig as TestConfig;
const zipper = zipperConfig as TestConfig;
const pushUp = pushUpConfig as TestConfig;
const sitUp = sitUpConfig as TestConfig;
const squat = squatConfig as TestConfig;
const beepTest = beepTestConfig as TestConfig;
const sprint = sprintConfig as TestConfig;
const tTest = tTestConfig as TestConfig;
const verticalJump = verticalJumpConfig as TestConfig;
const medicineBall = medicineBallConfig as TestConfig;

const male25: StudentContext = {
  sex: 'male',
  dateOfBirth: new Date(2001, 5, 15),
  assessmentDate: new Date(2027, 0, 2),
};

const female36: StudentContext = {
  sex: 'female',
  dateOfBirth: new Date(1990, 5, 15),
  assessmentDate: new Date(2027, 0, 2),
};

describe('Boundary conditions — every range start and end', () => {
  describe('BMI', () => {
    it.each([
      { weight: 52, height: 1.75, classification: 'Underweight', points: 1 },
      { weight: 56.7, height: 1.75, classification: 'Normal', points: 5 },
      { weight: 76.5, height: 1.75, classification: 'Overweight', points: 2 },
      { weight: 92, height: 1.75, classification: 'Obese', points: 0 },
    ])('$classification', ({ weight, height, classification, points }) => {
      const r = scoreActivity(bmi, { weight, height }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Step Test — women 36–45 (corrected 103–110 Above Average)', () => {
    it.each([
      { bpm: 89, classification: 'Excellent', points: 6 },
      { bpm: 90, classification: 'Good', points: 5 },
      { bpm: 102, classification: 'Good', points: 5 },
      { bpm: 103, classification: 'Above Average', points: 4 },
      { bpm: 110, classification: 'Above Average', points: 4 },
      { bpm: 111, classification: 'Average', points: 3 },
      { bpm: 118, classification: 'Average', points: 3 },
      { bpm: 119, classification: 'Below Average', points: 2 },
      { bpm: 128, classification: 'Below Average', points: 2 },
      { bpm: 129, classification: 'Poor', points: 1 },
      { bpm: 140, classification: 'Poor', points: 1 },
      { bpm: 141, classification: 'Very Poor', points: 0 },
    ])('$bpm bpm → $classification', ({ bpm, classification, points }) => {
      const r = scoreActivity(stepTest, { value: bpm }, female36);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Sit and Reach — men (repeated-attempts input shape)', () => {
    it.each([
      { cm: 28, classification: 'Super', points: 6 },
      { cm: 27, classification: 'Excellent', points: 5 },
      { cm: 17, classification: 'Excellent', points: 5 },
      { cm: 16, classification: 'Good', points: 4 },
      { cm: 6, classification: 'Good', points: 4 },
      { cm: 5, classification: 'Average', points: 3 },
      { cm: 0, classification: 'Average', points: 3 },
      { cm: -1, classification: 'Fair', points: 2 },
      { cm: -8, classification: 'Fair', points: 2 },
      { cm: -9, classification: 'Poor', points: 1 },
      { cm: -20, classification: 'Poor', points: 1 },
      { cm: -21, classification: 'Very Poor', points: 0 },
    ])('$cm cm → $classification', ({ cm, classification, points }) => {
      const r = scoreActivity(sitAndReach, { values: [cm] }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Back Extension — intentional point gaps (no 2 or 0 points)', () => {
    it.each([
      { cm: 31, classification: 'Excellent', points: 6 },
      { cm: 30, classification: 'Very Good', points: 5 },
      { cm: 29, classification: 'Good', points: 4 },
      { cm: 20, classification: 'Good', points: 4 },
      { cm: 19, classification: 'Average', points: 3 },
      { cm: 10, classification: 'Average', points: 3 },
      { cm: 9, classification: 'Poor', points: 1 },
      { cm: 0, classification: 'Poor', points: 1 },
    ])('$cm cm → $classification ($points pts)', ({ cm, classification, points }) => {
      const r = scoreActivity(backExtension, { values: [cm] }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Zipper Test', () => {
    it.each([
      { cm: 6.0, classification: 'Excellent', points: 5 },
      { cm: 4.0, classification: 'Very Good', points: 4 },
      { cm: 5.9, classification: 'Very Good', points: 4 },
      { cm: 2.0, classification: 'Good', points: 3 },
      { cm: 3.9, classification: 'Good', points: 3 },
      { cm: 0.1, classification: 'Fair', points: 2 },
      { cm: 1.9, classification: 'Fair', points: 2 },
      { cm: 0.0, classification: 'Needs Improvement', points: 1 },
      { cm: -0.1, classification: 'Poor', points: 0 },
      { cm: -5.0, classification: 'Poor', points: 0 },
    ])('$cm cm → $classification', ({ cm, classification, points }) => {
      const r = scoreActivity(zipper, { left: cm, right: cm }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Push-Up — men 20–29 (overlap at 39 → Good via higherRating)', () => {
    it.each([
      { reps: 48, classification: 'Excellent', points: 6 },
      { reps: 47, classification: 'Good', points: 5 },
      { reps: 39, classification: 'Good', points: 5 },
      { reps: 38, classification: 'Above Average', points: 4 },
      { reps: 30, classification: 'Above Average', points: 4 },
      { reps: 29, classification: 'Average', points: 3 },
      { reps: 17, classification: 'Average', points: 3 },
      { reps: 16, classification: 'Below Average', points: 2 },
      { reps: 10, classification: 'Below Average', points: 2 },
      { reps: 9, classification: 'Poor', points: 1 },
      { reps: 4, classification: 'Poor', points: 1 },
      { reps: 3, classification: 'Very Poor', points: 0 },
    ])('$reps reps → $classification', ({ reps, classification, points }) => {
      const r = scoreActivity(pushUp, { value: reps, variation: 'standard' }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Sit-Up — men 18–25', () => {
    it.each([
      { reps: 50, classification: 'Excellent', points: 6 },
      { reps: 49, classification: 'Good', points: 5 },
      { reps: 44, classification: 'Good', points: 5 },
      { reps: 43, classification: 'Above Average', points: 4 },
      { reps: 39, classification: 'Above Average', points: 4 },
      { reps: 38, classification: 'Average', points: 3 },
      { reps: 35, classification: 'Average', points: 3 },
      { reps: 34, classification: 'Below Average', points: 2 },
      { reps: 31, classification: 'Below Average', points: 2 },
      { reps: 30, classification: 'Poor', points: 1 },
      { reps: 25, classification: 'Poor', points: 1 },
      { reps: 24, classification: 'Very Poor', points: 0 },
    ])('$reps reps → $classification', ({ reps, classification, points }) => {
      const r = scoreActivity(sitUp, { value: reps }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Squat — men 20–29', () => {
    it.each([
      { reps: 35, classification: 'Excellent', points: 6 },
      { reps: 34, classification: 'Good', points: 5 },
      { reps: 33, classification: 'Good', points: 5 },
      { reps: 32, classification: 'Above Average', points: 4 },
      { reps: 30, classification: 'Above Average', points: 4 },
      { reps: 29, classification: 'Average', points: 3 },
      { reps: 27, classification: 'Average', points: 3 },
      { reps: 26, classification: 'Below Average', points: 2 },
      { reps: 24, classification: 'Below Average', points: 2 },
      { reps: 23, classification: 'Poor', points: 1 },
      { reps: 21, classification: 'Poor', points: 1 },
      { reps: 20, classification: 'Very Poor', points: 0 },
    ])('$reps reps → $classification', ({ reps, classification, points }) => {
      const r = scoreActivity(squat, { value: reps }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Beep Test — men (overlap at 11, 9, 7 → higherRating)', () => {
    it.each([
      { level: 14, classification: 'Excellent', points: 6 },
      { level: 13, classification: 'Very Good', points: 5 },
      { level: 11, classification: 'Very Good', points: 5 },
      { level: 10, classification: 'Good', points: 4 },
      { level: 9, classification: 'Good', points: 4 },
      { level: 7, classification: 'Average', points: 3 },
      { level: 6, classification: 'Poor', points: 1 },
      { level: 5, classification: 'Poor', points: 1 },
      { level: 4, classification: 'Very Poor', points: 0 },
    ])('level $level → $classification', ({ level, classification, points }) => {
      const r = scoreActivity(beepTest, { level, shuttle: 1 }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('40-Meter Sprint — reach-the-mark thresholds', () => {
    it.each([
      { time: 5.84, classification: 'Fastest', points: 5 },
      { time: 5.85, classification: 'Average', points: 3 },
      { time: 7.90, classification: 'Average', points: 3 },
      { time: 7.91, classification: 'Slowest', points: 1 },
      { time: 9.04, classification: 'Slowest', points: 1 },
      { time: 9.05, classification: 'SlowerThan904', points: 0 },
    ])('$time s → $classification ($points pts)', ({ time, classification, points }) => {
      const r = scoreActivity(sprint, { values: [time] }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('T-Test — men (exact boundaries 9.50 and 10.50 are Good per ruling 3.3)', () => {
    it.each([
      { time: 9.4, classification: 'Excellent', points: 6 },
      { time: 9.5, classification: 'Good', points: 5 },
      { time: 10.5, classification: 'Good', points: 5 },
      { time: 10.6, classification: 'Average', points: 3 },
      { time: 11.5, classification: 'Average', points: 3 },
      { time: 11.6, classification: 'Poor', points: 1 },
    ])('$time s → $classification', ({ time, classification, points }) => {
      const r = scoreActivity(tTest, { values: [time] }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Vertical Jump — men (30 cm exactly is Poor per ruling 3.6)', () => {
    it.each([
      { cm: 71, classification: 'Excellent', points: 6 },
      { cm: 70, classification: 'Very Good', points: 5 },
      { cm: 61, classification: 'Very Good', points: 5 },
      { cm: 60, classification: 'Above Average', points: 4 },
      { cm: 51, classification: 'Above Average', points: 4 },
      { cm: 50, classification: 'Average', points: 3 },
      { cm: 41, classification: 'Average', points: 3 },
      { cm: 40, classification: 'Below Average', points: 2 },
      { cm: 31, classification: 'Below Average', points: 2 },
      { cm: 30, classification: 'Poor', points: 1 },
      { cm: 20, classification: 'Poor', points: 1 },
    ])('$cm cm → $classification', ({ cm, classification, points }) => {
      const r = scoreActivity(verticalJump, { values: [cm] }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });

  describe('Medicine Ball — equality-to-mean (ruling 4.4)', () => {
    it.each([
      { distance: 7.72, classification: 'Excellent', points: 6 },
      { distance: 7.71, classification: 'Average', points: 3 },
      { distance: 7.70, classification: 'Below Average', points: 1 },
    ])('men $distance m → $classification', ({ distance, classification, points }) => {
      const r = scoreActivity(medicineBall, { values: [distance] }, male25);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });

    it.each([
      { distance: 5.55, classification: 'Excellent', points: 6 },
      { distance: 5.54, classification: 'Average', points: 3 },
      { distance: 5.53, classification: 'Below Average', points: 1 },
    ])('women $distance m → $classification', ({ distance, classification, points }) => {
      const r = scoreActivity(medicineBall, { values: [distance] }, female36);
      expect(r.classification).toBe(classification);
      expect(r.points).toBe(points);
    });
  });
});