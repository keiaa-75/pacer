import type {
  AssessmentPlan,
  TestConfig,
  GradingScale,
  StudentContext,
  RawActivityInput,
  ActivityResult,
  AssessmentResult,
  OverallGrade,
} from './types';
import { scoreActivity } from './engine';
import { round } from './rounding';

/**
 * Score a complete assessment.
 */
export function scoreAssessment(
  plan: AssessmentPlan,
  testConfigs: Map<string, TestConfig>,
  inputs: Map<string, RawActivityInput>,
  student: StudentContext,
  gradingScale: GradingScale,
  studentId: string
): AssessmentResult {
  const activities: ActivityResult[] = [];
  const missingActivities: string[] = [];
  const invalidActivities: string[] = [];

  // Score each activity in the plan
  for (const activity of plan.activities) {
    const config = testConfigs.get(activity.testId);
    if (!config) {
      throw new Error(`Test config not found for activity: ${activity.testId}`);
    }

    const rawInput = inputs.get(activity.testId);

    if (!rawInput) {
      // Missing input
      if (activity.inclusion === 'required') {
        missingActivities.push(activity.testId);
      }

      activities.push({
        testId: activity.testId,
        status: 'missing',
        rawInput: null,
        normalizedValue: null,
        selectedValue: null,
        classification: null,
        points: null,
        configVersion: config.configVersion,
        auditTrail: {
          rawInput: null as any,
          normalizedValues: [],
          selectedValue: 0,
          classification: null,
          points: null,
        },
      });
      continue;
    }

    // Score the activity
    const result = scoreActivity(config, rawInput, student);
    activities.push(result);

    if (result.status === 'invalid') {
      invalidActivities.push(activity.testId);
    }
  }

  // Determine assessment status
  let status: 'complete' | 'incomplete' | 'invalid' = 'complete';
  if (missingActivities.length > 0) {
    status = 'incomplete';
  } else if (invalidActivities.length > 0) {
    status = 'invalid';
  }

  // Calculate overall grade if complete
  let overall: OverallGrade | null = null;
  if (status === 'complete') {
    overall = calculateOverallGrade(activities, gradingScale);
  }

  return {
    studentId,
    assessmentDate: student.assessmentDate,
    planId: plan.id,
    status,
    activities,
    overall,
    missingActivities,
    invalidActivities,
    configVersion: plan.configVersion,
  };
}

/**
 * Calculate the overall grade from activity results.
 * Returns null when there are no scored activities (e.g., an all-ungraded plan
 * like Low Planking), so the assessment can still be "complete" without a grade.
 */
function calculateOverallGrade(
  activities: ActivityResult[],
  gradingScale: GradingScale
): OverallGrade | null {
  // Filter to only scored activities with points
  const scoredActivities = activities.filter(
    a => a.status === 'scored' && a.points !== null
  );

  // An assessment with only ungraded observations (e.g., Low Planking) is
  // complete but has no overall grade.
  if (scoredActivities.length === 0) {
    return null;
  }

  // Sum points
  const totalPoints = scoredActivities.reduce((sum, a) => sum + (a.points || 0), 0);

  // Calculate average
  const averagePoints = totalPoints / scoredActivities.length;

  // Round to nearest whole number (halves round up)
  const roundedPoints = Math.round(averagePoints);

  // Find matching grade in scale
  const gradeEntry = gradingScale.scale.find(s => s.roundedPoints === roundedPoints);
  if (!gradeEntry) {
    throw new Error(`No grade entry found for rounded points: ${roundedPoints}`);
  }

  return {
    averagePoints,
    roundedPoints,
    rating: gradeEntry.rating,
    gradeRange: gradeEntry.gradeRange,
    equivalent: gradeEntry.equivalent,
  };
}