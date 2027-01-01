/**
 * Look up points for a classification.
 * Returns null if the classification has no point mapping (intentional gap).
 */
export function lookupPoints(
  classification: string,
  pointsMap: Record<string, number>
): number | null {
  if (classification in pointsMap) {
    return pointsMap[classification];
  }
  return null;
}