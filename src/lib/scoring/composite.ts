import type { CompositeAggregationMode } from './configs/types';

/**
 * Aggregate paired measurements (e.g., Zipper left/right).
 */
export function aggregateComposite(
  left: number,
  right: number,
  mode: CompositeAggregationMode
): number {
  if (mode === 'higher') {
    return Math.max(left, right);
  }

  if (mode === 'lower') {
    return Math.min(left, right);
  }

  if (mode === 'average') {
    return (left + right) / 2;
  }

  throw new Error(`Unknown composite aggregation mode: ${mode}`);
}