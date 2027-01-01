import { round } from '../rounding';

/**
 * Calculate BMI from weight (kg) and height (m).
 * Returns BMI rounded to 1 decimal place using half-up rounding.
 */
export function calculateBMI(weight: number, height: number): number {
  if (height <= 0) {
    throw new Error('Height must be positive');
  }
  if (weight <= 0) {
    throw new Error('Weight must be positive');
  }

  const bmi = weight / (height * height);
  return round(bmi, 1, 'half-up');
}