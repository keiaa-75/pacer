import type { TestConfig, AssessmentPlan, GradingScale } from './configs/types';

// ============================================================================
// Input Types
// ============================================================================

export type PushUpVariation = 'standard' | 'modified';

export interface StudentContext {
  sex: 'male' | 'female';
  dateOfBirth: Date;
  assessmentDate: Date;
}

export type RawActivityInput =
  | ScalarInput
  | DerivedInput
  | RepeatedAttemptsInput
  | PairedInput
  | StructuredInput;

export interface ScalarInput {
  value: number;
  /**
   * Optional variation for tests that distinguish performed variations
   * (currently only Push-Up: 'standard' | 'modified').
   * Ignored by tests whose config does not declare a variation dimension.
   */
  variation?: PushUpVariation;
}

export interface DerivedInput {
  weight: number; // kg
  height: number; // m
}

export interface RepeatedAttemptsInput {
  values: number[];
}

export interface PairedInput {
  left: number;
  right: number;
}

export interface StructuredInput {
  level: number;
  shuttle: number;
  auxiliary?: Record<string, number>;
}

// ============================================================================
// Result Types
// ============================================================================

export type ActivityStatus = 'scored' | 'ungraded' | 'invalid' | 'missing';

export interface AuditTrail {
  rawInput: RawActivityInput;
  normalizedValues: number[];
  selectedValue: number;
  ageUsed?: number;
  variationUsed?: string;
  normGroupMatched?: string;
  classification: string | null;
  points: number | null;
}

export interface ActivityResult {
  testId: string;
  status: ActivityStatus;
  rawInput: RawActivityInput | null;
  normalizedValue: number | null;
  selectedValue: number | null;
  classification: string | null;
  points: number | null;
  configVersion: string;
  auditTrail: AuditTrail;
  error?: string;
}

export type AssessmentStatus = 'complete' | 'incomplete' | 'invalid';

export interface OverallGrade {
  averagePoints: number;
  roundedPoints: number;
  rating: string;
  gradeRange: string;
  equivalent: number;
}

export interface AssessmentResult {
  studentId: string;
  assessmentDate: Date;
  planId: string;
  status: AssessmentStatus;
  activities: ActivityResult[];
  overall: OverallGrade | null;
  missingActivities: string[];
  invalidActivities: string[];
  configVersion: string;
}

// ============================================================================
// Configuration Types (re-exported for convenience)
// ============================================================================

export type { TestConfig, AssessmentPlan, GradingScale };