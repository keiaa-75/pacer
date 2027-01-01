// File: src/lib/scoring/configs/validation.ts

import { z } from 'zod';

// Enum validators
const SexCategorySchema = z.enum(['male', 'female']);
const PerformanceDirectionSchema = z.enum(['higher', 'lower', 'none']);
const RoundingModeSchema = z.enum(['half-away-from-zero', 'half-up', 'none']);
const AttemptSelectionModeSchema = z.enum(['best', 'higher', 'lower', 'average']);
const CompositeAggregationModeSchema = z.enum(['higher', 'lower', 'average']);
const InclusionStatusSchema = z.enum(['required', 'optional', 'ungraded']);
const InputShapeSchema = z.enum(['scalar', 'derived', 'repeated-attempts', 'paired', 'structured']);
const CategorySchema = z.enum(['health-related', 'skill-related', 'observation']);

// Age band validator
const AgeBandSchema = z.object({
  min: z.number().int().min(0),
  max: z.number().int().min(0)
}).refine(data => data.max >= data.min, {
  message: 'Age band max must be >= min'
});

// Norm range validator
const NormRangeSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  minInclusive: z.boolean(),
  maxInclusive: z.boolean(),
  classification: z.string().min(1)
}).refine(data => {
  // At least one boundary must be defined
  if (data.min === undefined && data.max === undefined) {
    return false;
  }
  // If both are defined, min must be <= max
  if (data.min !== undefined && data.max !== undefined) {
    if (data.min > data.max) return false;
    // If min === max, both must be inclusive
    if (data.min === data.max && (!data.minInclusive || !data.maxInclusive)) {
      return false;
    }
  }
  return true;
}, {
  message: 'Invalid range: min must be <= max, and if min === max, both must be inclusive'
});

// Norm group validator
const NormGroupSchema = z.object({
  sex: SexCategorySchema.optional(),
  variation: z.string().optional(),
  ageBand: AgeBandSchema.optional(),
  ranges: z.array(NormRangeSchema).min(1)
});

// Attempts config validator
const AttemptsConfigSchema = z.object({
  min: z.number().int().min(1),
  max: z.number().int().min(1),
  defaultSelection: AttemptSelectionModeSchema,
  allowedSelections: z.array(AttemptSelectionModeSchema).min(1)
}).refine(data => data.max >= data.min, {
  message: 'Attempts max must be >= min'
}).refine(data => data.allowedSelections.includes(data.defaultSelection), {
  message: 'Default selection must be in allowed selections'
});

// Composite aggregation validator
const CompositeAggregationConfigSchema = z.object({
  dimensions: z.array(z.string()).min(1),
  defaultMode: CompositeAggregationModeSchema,
  allowedModes: z.array(CompositeAggregationModeSchema).min(1)
}).refine(data => data.allowedModes.includes(data.defaultMode), {
  message: 'Default mode must be in allowed modes'
});

// Context dimensions validator
const ContextDimensionsSchema = z.object({
  sex: z.boolean().optional(),
  age: z.boolean().optional(),
  variation: z.array(z.string()).optional()
});

// Auxiliary input validator
const AuxiliaryInputSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  unit: z.string().min(1),
  usedForScoring: z.boolean()
});

// Input reduction validator
const InputReductionSchema = z.object({
  strategy: z.enum(['beep-test-completed-level'])
});

// Main test config validator
export const TestConfigSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  category: CategorySchema,
  description: z.string().optional(),
  
  inputShape: InputShapeSchema,
  inputReduction: InputReductionSchema.optional(),
  canonicalUnit: z.string().min(1),
  precision: z.number().int().min(0),
  roundingMode: RoundingModeSchema,
  performanceDirection: PerformanceDirectionSchema,
  
  attempts: AttemptsConfigSchema.optional(),
  compositeAggregation: CompositeAggregationConfigSchema.optional(),
  auxiliaryInputs: z.array(AuxiliaryInputSchema).optional(),
  
  contextDimensions: ContextDimensionsSchema,
  norms: z.array(NormGroupSchema),
  
  points: z.record(z.string(), z.number()),
  inclusion: z.object({
    default: InclusionStatusSchema
  }),
  
  overlapResolution: z.enum(['higherRating']).optional(),
  sourceReference: z.string().min(1),
  rulingReferences: z.array(z.string()).optional(),
  configVersion: z.string().min(1)
}).refine(data => {
  // Ungraded tests cannot have points
  if (data.inclusion.default === 'ungraded') {
    return Object.keys(data.points).length === 0;
  }
  return true;
}, {
  message: 'Ungraded tests cannot have point mappings'
}).refine(data => {
  // Structured input must have inputReduction
  if (data.inputShape === 'structured') {
    return data.inputReduction !== undefined;
  }
  return true;
}, {
  message: 'Structured input shape requires inputReduction strategy'
}).refine(data => {
  // Repeated attempts must have attempts config
  if (data.inputShape === 'repeated-attempts') {
    return data.attempts !== undefined;
  }
  return true;
}, {
  message: 'Repeated attempts input shape requires attempts configuration'
}).refine(data => {
  // Paired input must have compositeAggregation
  if (data.inputShape === 'paired') {
    return data.compositeAggregation !== undefined;
  }
  return true;
}, {
  message: 'Paired input shape requires compositeAggregation configuration'
});

// Assessment plan validator
export const AssessmentPlanSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  description: z.string().optional(),
  activities: z.array(z.object({
    testId: z.string().min(1),
    inclusion: InclusionStatusSchema
  })).min(1),
  sourceReference: z.string().min(1),
  rulingReferences: z.array(z.string()).optional(),
  configVersion: z.string().min(1)
});

// Grading scale validator
export const GradingScaleSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  description: z.string().optional(),
  roundingMode: RoundingModeSchema,
  scale: z.array(z.object({
    roundedPoints: z.number().int().min(0),
    rating: z.string().min(1),
    gradeRange: z.string().min(1),
    equivalent: z.number().min(0)
  })).min(1),
  sourceReference: z.string().min(1),
  rulingReferences: z.array(z.string()).optional(),
  configVersion: z.string().min(1)
});

// Validation result type
export interface ValidationResult {
  success: boolean;
  errors: string[];
  warnings: string[];
}

// Advanced validation functions
export function validateNormRanges(ranges: z.infer<typeof NormRangeSchema>[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Check for gaps and overlaps
  const sortedRanges = [...ranges].sort((a, b) => {
    const aMin = a.min ?? -Infinity;
    const bMin = b.min ?? -Infinity;
    return aMin - bMin;
  });
  
  for (let i = 0; i < sortedRanges.length - 1; i++) {
    const current = sortedRanges[i];
    const next = sortedRanges[i + 1];
    
    const currentMax = current.max ?? Infinity;
    const nextMin = next.min ?? -Infinity;
    
    // Check for overlap
    if (currentMax > nextMin) {
      // Overlap detected - this is only allowed if overlapResolution is set
      warnings.push(`Potential overlap between "${current.classification}" and "${next.classification}"`);
    }
    
    // Check for gaps
    if (currentMax < nextMin) {
      // Gap detected
      if (current.maxInclusive && next.minInclusive) {
        // Both inclusive, check if there's a gap
        if (currentMax + 1 < nextMin) {
          warnings.push(`Gap between "${current.classification}" (max: ${currentMax}) and "${next.classification}" (min: ${nextMin})`);
        }
      } else {
        warnings.push(`Gap between "${current.classification}" and "${next.classification}"`);
      }
    }
  }
  
  return {
    success: errors.length === 0,
    errors,
    warnings
  };
}

export function validateAgeBands(ageBands: z.infer<typeof AgeBandSchema>[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  const sortedBands = [...ageBands].sort((a, b) => a.min - b.min);
  
  for (let i = 0; i < sortedBands.length - 1; i++) {
    const current = sortedBands[i];
    const next = sortedBands[i + 1];
    
    // Check for overlap
    if (current.max >= next.min) {
      errors.push(`Age bands overlap: ${current.min}-${current.max} and ${next.min}-${next.max}`);
    }
    
    // Check for gaps
    if (current.max + 1 < next.min) {
      warnings.push(`Gap in age bands: ${current.max} to ${next.min}`);
    }
  }
  
  return {
    success: errors.length === 0,
    errors,
    warnings
  };
}

export function validatePointMappings(
  classifications: string[],
  points: Record<string, number>,
  inclusion: 'required' | 'optional' | 'ungraded'
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (inclusion === 'ungraded') {
    if (Object.keys(points).length > 0) {
      errors.push('Ungraded test has point mappings');
    }
    return { success: errors.length === 0, errors, warnings };
  }
  
  // Check that all classifications have point mappings
  for (const classification of classifications) {
    if (!(classification in points)) {
      warnings.push(`Classification "${classification}" has no point mapping (may be intentional)`);
    }
  }
  
  // Check for orphaned point mappings
  for (const key of Object.keys(points)) {
    if (!classifications.includes(key)) {
      errors.push(`Point mapping for "${key}" has no corresponding classification`);
    }
  }
  
  return {
    success: errors.length === 0,
    errors,
    warnings
  };
}