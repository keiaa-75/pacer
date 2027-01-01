import type { NormGroup, NormRange } from './configs/types';

/**
 * Match a value against norm ranges and return the classification.
 * Applies overlap resolution if configured.
 */
export function matchNorm(
  value: number,
  ranges: NormRange[],
  classificationOrder: string[],
  overlapResolution?: 'higherRating'
): string | null {
  const matches: string[] = [];

  for (const range of ranges) {
    if (isValueInRange(value, range)) {
      matches.push(range.classification);
    }
  }

  if (matches.length === 0) {
    return null;
  }

  if (matches.length === 1) {
    return matches[0];
  }

  // Multiple matches - apply overlap resolution
  if (overlapResolution === 'higherRating') {
    return getHigherClassification(matches, classificationOrder);
  }

  // Default: return first match
  return matches[0];
}

/**
 * Check if a value falls within a norm range.
 */
function isValueInRange(value: number, range: NormRange): boolean {
  const { min, max, minInclusive, maxInclusive } = range;

  let meetsMin = true;
  if (min !== undefined) {
    meetsMin = minInclusive ? value >= min : value > min;
  }

  let meetsMax = true;
  if (max !== undefined) {
    meetsMax = maxInclusive ? value <= max : value < max;
  }

  return meetsMin && meetsMax;
}

/**
 * Get the higher classification based on the fitness order.
 */
function getHigherClassification(
  classifications: string[],
  classificationOrder: string[]
): string {
  let highestIndex = Infinity;
  let highestClassification = classifications[0];

  for (const classification of classifications) {
    const index = classificationOrder.indexOf(classification);
    if (index !== -1 && index < highestIndex) {
      highestIndex = index;
      highestClassification = classification;
    }
  }

  return highestClassification;
}

/**
 * Find the matching norm group based on context dimensions.
 */
export function findNormGroup(
  normGroups: NormGroup[],
  context: {
    sex?: 'male' | 'female';
    ageBand?: { min: number; max: number };
    variation?: string;
  }
): NormGroup | null {
  for (const group of normGroups) {
    // Check sex
    if (group.sex && context.sex && group.sex !== context.sex) {
      continue;
    }

    // Check variation
    if (group.variation && context.variation && group.variation !== context.variation) {
      continue;
    }

    // Check age band
    if (group.ageBand && context.ageBand) {
      if (
        group.ageBand.min !== context.ageBand.min ||
        group.ageBand.max !== context.ageBand.max
      ) {
        continue;
      }
    }

    return group;
  }

  return null;
}