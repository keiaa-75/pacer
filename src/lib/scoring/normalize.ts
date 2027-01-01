import type { TestConfig } from './configs/types';
import { round } from './rounding';

/**
 * Normalize a raw measurement to the test's canonical unit and precision.
 */
export function normalizeMeasurement(
  value: number,
  config: TestConfig
): number {
  return round(value, config.precision, config.roundingMode);
}

/**
 * Normalize multiple attempts.
 */
export function normalizeAttempts(
  values: number[],
  config: TestConfig
): number[] {
  return values.map(v => normalizeMeasurement(v, config));
}