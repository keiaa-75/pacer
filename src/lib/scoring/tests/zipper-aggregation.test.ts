import { describe, it, expect } from 'vitest';
import { scoreActivity } from '../engine';
import type { TestConfig, StudentContext } from '../types';
import zipperConfig from '../configs/tests/zipper.json';

const zipper = zipperConfig as TestConfig;

const male25: StudentContext = {
  sex: 'male',
  dateOfBirth: new Date(2001, 5, 15),
  assessmentDate: new Date(2027, 0, 2),
};

describe('Zipper Test left/right aggregation (rulings 4.5)', () => {
  describe('Default mode: higher (numerically greater signed value)', () => {
    it('left=3.5, right=2.0 → 3.5 → Good', () => {
      const r = scoreActivity(zipper, { left: 3.5, right: 2.0 }, male25);
      expect(r.selectedValue).toBe(3.5);
      expect(r.classification).toBe('Good');
      expect(r.points).toBe(3);
    });

    it('left=-1.0, right=0.5 → 0.5 → Fair', () => {
      const r = scoreActivity(zipper, { left: -1.0, right: 0.5 }, male25);
      expect(r.selectedValue).toBe(0.5);
      expect(r.classification).toBe('Fair');
      expect(r.points).toBe(2);
    });

    it('left=0.0, right=0.0 → 0.0 → Needs Improvement', () => {
      const r = scoreActivity(zipper, { left: 0.0, right: 0.0 }, male25);
      expect(r.selectedValue).toBe(0.0);
      expect(r.classification).toBe('Needs Improvement');
      expect(r.points).toBe(1);
    });
  });

  describe('Aggregation occurs BEFORE classification', () => {
    it('left=4.0, right=2.0 → higher=4.0 → Very Good (not averaging classifications)', () => {
      const r = scoreActivity(zipper, { left: 4.0, right: 2.0 }, male25);
      expect(r.selectedValue).toBe(4.0);
      expect(r.classification).toBe('Very Good');
      expect(r.points).toBe(4);
    });
  });

  describe('Symmetric inputs', () => {
    it('left=6.0, right=6.0 → 6.0 → Excellent', () => {
      const r = scoreActivity(zipper, { left: 6.0, right: 6.0 }, male25);
      expect(r.selectedValue).toBe(6.0);
      expect(r.classification).toBe('Excellent');
      expect(r.points).toBe(5);
    });
  });
});