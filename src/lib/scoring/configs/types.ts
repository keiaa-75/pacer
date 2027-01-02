export type SexCategory = 'male' | 'female';
export type PerformanceDirection = 'higher' | 'lower' | 'none';
export type RoundingMode = 'half-away-from-zero' | 'half-up' | 'none';
export type AttemptSelectionMode = 'best' | 'higher' | 'lower' | 'average';
export type CompositeAggregationMode = 'higher' | 'lower' | 'average';
export type InclusionStatus = 'required' | 'optional' | 'ungraded';
export type InputShape = 'scalar' | 'derived' | 'repeated-attempts' | 'paired' | 'structured';

export interface AgeBand {
  min: number; // inclusive
  max: number; // inclusive
}

export interface NormRange {
  min?: number;
  max?: number;
  minInclusive: boolean; // true = >=, false = >
  maxInclusive: boolean; // true = <=, false = <
  classification: string;
}

export interface NormGroup {
  sex?: SexCategory;
  variation?: string; // e.g., 'standard', 'modified'
  ageBand?: AgeBand;
  ranges: NormRange[];
}

export interface AttemptsConfig {
  min: number;
  max: number;
  defaultSelection: AttemptSelectionMode;
  allowedSelections: AttemptSelectionMode[];
}

export interface CompositeAggregationConfig {
  dimensions: string[]; // e.g., ['left', 'right']
  defaultMode: CompositeAggregationMode;
  allowedModes: CompositeAggregationMode[];
}

export interface ContextDimensions {
  sex?: boolean;
  age?: boolean;
  variation?: string[];
}

export interface AuxiliaryInput {
  id: string;
  displayName: string;
  unit: string;
  usedForScoring: boolean;
}

export interface TestConfig {
  id: string;
  displayName: string;
  category: 'health-related' | 'skill-related' | 'observation';
  description?: string;
  
  // Input & Measurement
  inputShape: InputShape;
  inputReduction?: {
    strategy: 'beep-test-completed-level';
  };
  canonicalUnit: string;
  precision: number;
  roundingMode: RoundingMode;
  performanceDirection: PerformanceDirection;
  
  // Attempts & Aggregation
  attempts?: AttemptsConfig;
  compositeAggregation?: CompositeAggregationConfig;
  auxiliaryInputs?: AuxiliaryInput[];
  
  // Context & Norms
  contextDimensions: ContextDimensions;
  norms: NormGroup[];
  
  // Classification order (for overlap resolution)
  // Required for tests with norms; may be empty for ungraded tests with no norms
  classificationOrder: string[];
  
  // Points & Inclusion
  points: Record<string, number>;
  inclusion: {
    default: InclusionStatus;
  };
  
  // Rules & Provenance
  overlapResolution?: 'higherRating';
  sourceReference: string;
  rulingReferences?: string[];
  configVersion: string;
}

export interface AssessmentPlan {
  id: string;
  displayName: string;
  description?: string;
  activities: Array<{
    testId: string;
    inclusion: InclusionStatus;
  }>;
  sourceReference: string;
  rulingReferences?: string[];
  configVersion: string;
}

export interface GradingScale {
  id: string;
  displayName: string;
  description?: string;
  roundingMode: RoundingMode;
  scale: Array<{
    roundedPoints: number;
    rating: string;
    gradeRange: string;
    equivalent: number;
  }>;
  sourceReference: string;
  rulingReferences?: string[];
  configVersion: string;
}