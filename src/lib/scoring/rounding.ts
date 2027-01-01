import type { RoundingMode } from './configs/types';

/**
 * Round a number to the specified decimal places using the given rounding mode.
 */
export function round(
  value: number,
  decimals: number,
  mode: RoundingMode
): number {
  if (mode === 'none') {
    return value;
  }

  const factor = Math.pow(10, decimals);

  if (mode === 'half-away-from-zero') {
    // Round halves away from zero: -16.5 → -17, +16.5 → +17
    const shifted = value * factor;
    const rounded = Math.sign(shifted) * Math.floor(Math.abs(shifted) + 0.5);
    return rounded / factor;
  }

  if (mode === 'half-up') {
    // Round halves up (toward +∞): 3.875 → 4, -3.875 → -3
    return Math.floor(value * factor + 0.5) / factor;
  }

  throw new Error(`Unknown rounding mode: ${mode}`);
}

/**
 * Truncate a number to the specified decimal places without rounding.
 */
export function truncate(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.trunc(value * factor) / factor;
}