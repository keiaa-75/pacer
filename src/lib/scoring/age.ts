/**
 * Calculate age on a specific date.
 */
export function calculateAge(dateOfBirth: Date, assessmentDate: Date): number {
  let age = assessmentDate.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = assessmentDate.getMonth() - dateOfBirth.getMonth();
  
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && assessmentDate.getDate() < dateOfBirth.getDate())
  ) {
    age--;
  }
  
  return age;
}

/**
 * Resolve the appropriate age band for a given age.
 * Applies fallback rules:
 * - If age < youngest band min, use youngest band
 * - Special handling for Push-Up age 66+ (use 60-65 band)
 */
export function resolveAgeBand(
  age: number,
  testId: string,
  ageBands: Array<{ min: number; max: number }>
): { min: number; max: number } | null {
  if (ageBands.length === 0) {
    return null;
  }

  // Sort bands by min age
  const sorted = [...ageBands].sort((a, b) => a.min - b.min);

  // Special case: Push-Up age 66+ uses 60-65 band
  if (testId === 'push-up' && age >= 66) {
    const band60to65 = sorted.find(b => b.min === 60 && b.max === 65);
    if (band60to65) {
      return band60to65;
    }
  }

  // Find the band that contains the age
  for (const band of sorted) {
    if (age >= band.min && age <= band.max) {
      return band;
    }
  }

  // Fallback: if age < youngest band, use youngest band
  if (age < sorted[0].min) {
    return sorted[0];
  }

  // If age > oldest band max, use oldest band
  return sorted[sorted.length - 1];
}