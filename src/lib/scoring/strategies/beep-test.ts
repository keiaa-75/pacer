/**
 * Reduce Beep Test structured input to the last fully completed level.
 * The level/shuttle detail is preserved as raw data for audit purposes.
 */
export function reduceBeepTestToLevel(level: number, shuttle: number): number {
  // The last fully completed level is the level reached
  // (shuttle detail is preserved in raw data but not used for classification)
  return level;
}