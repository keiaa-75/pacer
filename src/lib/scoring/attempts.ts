import type { AttemptSelectionMode, PerformanceDirection } from './configs/types';

/**
 * Select the best attempt based on the selection mode and performance direction.
 */
export function selectAttempt(
  values: number[],
  mode: AttemptSelectionMode,
  performanceDirection: PerformanceDirection
): number {
  if (values.length === 0) {
    throw new Error('Cannot select from empty attempts array');
  }

  if (mode === 'best') {
    // Best = highest for higher-is-better, lowest for lower-is-better
    if (performanceDirection === 'higher') {
      return Math.max(...values);
    } else if (performanceDirection === 'lower') {
      return Math.min(...values);
    } else {
      // For 'none' direction, just return the first value
      return values[0];
    }
  }

  if (mode === 'higher') {
    return Math.max(...values);
  }

  if (mode === 'lower') {
    return Math.min(...values);
  }

  if (mode === 'average') {
    const sum = values.reduce((acc, v) => acc + v, 0);
    return sum / values.length;
  }

  throw new Error(`Unknown attempt selection mode: ${mode}`);
}