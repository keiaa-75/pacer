// Core types
export type {
  StudentContext,
  RawActivityInput,
  ScalarInput,
  DerivedInput,
  RepeatedAttemptsInput,
  PairedInput,
  StructuredInput,
  ActivityResult,
  AssessmentResult,
  OverallGrade,
  ActivityStatus,
  AssessmentStatus,
  AuditTrail,
} from './types';

// Configuration types
export type {
  TestConfig,
  AssessmentPlan,
  GradingScale,
} from './configs/types';

// Main scoring functions
export { scoreActivity } from './engine';
export { scoreAssessment } from './assessment';

// Configuration loading
export {
  loadTestConfig,
  loadAssessmentPlan,
  loadGradingScale,
  loadTestConfigs,
} from './config-loader';

// Utility functions (for advanced use)
export { calculateAge, resolveAgeBand } from './age';
export { round, truncate } from './rounding';
export { normalizeMeasurement, normalizeAttempts } from './normalize';
export { selectAttempt } from './attempts';
export { aggregateComposite } from './composite';
export { matchNorm, findNormGroup } from './norm-match';
export { lookupPoints } from './points';
export { calculateBMI } from './strategies/bmi';
export { reduceBeepTestToLevel } from './strategies/beep-test';