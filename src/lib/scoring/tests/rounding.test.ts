import { describe, it, expect } from 'vitest';
import { scoreActivity } from '../engine';
import type { TestConfig, StudentContext } from '../types';
import sitAndReachConfig from '../configs/tests/sit-and-reach.json';
import backExtensionConfig from '../configs/tests/back-extension.json';
import verticalJumpConfig from '../configs/tests/vertical-jump.json';
import bmiConfig from '../configs/tests/bmi.json';

const sitAndReach = sitAndReachConfig as TestConfig;
const backExtension = backExtensionConfig as TestConfig;
const verticalJump = verticalJumpConfig as TestConfig;
const bmi = bmiConfig as TestConfig;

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

describe('Rounding rules (rulings 3.8)', () => {
  describe('Sit and Reach — halves away from zero', () => {
    it.each([
      { raw: 16.4, normalized: 16, classification: 'Good', points: 4 },
      { raw: 16.5, normalized: 17, classification: 'Excellent', points: 5 },
      { raw: 16.6, normalized: 17, classification: 'Excellent', points: 5 },
      { raw: -16.4, normalized: -16, classification: 'Poor', points: 1 },
      { raw: -16.5, normalized: -17, classification: 'Poor', points: 1 },
      { raw: -16.6, normalized: -17, classification: 'Poor', points: 1 },
      { raw: 0.5, normalized: 1, classification: 'Average', points: 3 },
      { raw: -0.5, normalized: -1, classification: 'Fair', points: 2 },
    ])(
      'raw $raw cm → normalized $normalized → $classification ($points pts)',
      ({ raw, normalized, classification, points }) => {
        const result = scoreActivity(sitAndReach, { values: [raw] }, male25);
        expect(result.status).toBe('scored');
        expect(result.selectedValue).toBe(normalized);
        expect(result.classification).toBe(classification);
        expect(result.points).toBe(points);
      }
    );
  });

  describe('Back Extension — halves away from zero', () => {
    it.each([
      { raw: 19.5, normalized: 20, classification: 'Good', points: 4 },
      { raw: 20.5, normalized: 21, classification: 'Good', points: 4 },
      { raw: 29.5, normalized: 30, classification: 'Very Good', points: 5 },
    ])(
      'raw $raw cm → normalized $normalized → $classification',
      ({ raw, normalized, classification, points }) => {
        const result = scoreActivity(backExtension, { values: [raw] }, male25);
        expect(result.selectedValue).toBe(normalized);
        expect(result.classification).toBe(classification);
        expect(result.points).toBe(points);
      }
    );
  });

  describe('Vertical Jump — halves away from zero', () => {
    it.each([
      { raw: 30.5, normalized: 31, classification: 'Below Average', points: 2 },
      { raw: 40.5, normalized: 41, classification: 'Average', points: 3 },
      { raw: 70.5, normalized: 71, classification: 'Excellent', points: 6 },
    ])(
      'raw $raw cm → normalized $normalized → $classification',
      ({ raw, normalized, classification, points }) => {
        const result = scoreActivity(verticalJump, { values: [raw] }, male25);
        expect(result.selectedValue).toBe(normalized);
        expect(result.classification).toBe(classification);
        expect(result.points).toBe(points);
      }
    );
  });

  describe('BMI — positive half-up rounding to one decimal', () => {
    it.each([
      { weight: 70, height: 1.75, expected: 22.9, classification: 'Normal', points: 5 },
      { weight: 80, height: 1.75, expected: 26.1, classification: 'Overweight', points: 2 },
      { weight: 50, height: 1.75, expected: 16.3, classification: 'Underweight', points: 1 },
      { weight: 100, height: 1.75, expected: 32.7, classification: 'Obese', points: 0 },
    ])(
      'weight=$weight height=$height → BMI $expected → $classification',
      ({ weight, height, expected, classification, points }) => {
        const result = scoreActivity(bmi, { weight, height }, male25);
        expect(result.selectedValue).toBe(expected);
        expect(result.classification).toBe(classification);
        expect(result.points).toBe(points);
      }
    );
  });
});