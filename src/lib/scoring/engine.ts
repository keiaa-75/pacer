import type {
  TestConfig,
  StudentContext,
  RawActivityInput,
  ActivityResult,
  AuditTrail,
} from './types';
import { calculateAge, resolveAgeBand } from './age';
import { normalizeMeasurement, normalizeAttempts } from './normalize';
import { selectAttempt } from './attempts';
import { aggregateComposite } from './composite';
import { matchNorm, findNormGroup } from './norm-match';
import { lookupPoints } from './points';
import { calculateBMI } from './strategies/bmi';
import { reduceBeepTestToLevel } from './strategies/beep-test';

/**
 * Score a single activity.
 */
export function scoreActivity(
  config: TestConfig,
  rawInput: RawActivityInput,
  student: StudentContext
): ActivityResult {
  const auditTrail: AuditTrail = {
    rawInput,
    normalizedValues: [],
    selectedValue: 0,
    classification: null,
    points: null,
  };

  try {
    // Step 1: Validate input shape
    validateInputShape(config, rawInput);

    // Step 2: Normalize measurements
    const normalizedValues = normalizeInput(config, rawInput);
    auditTrail.normalizedValues = normalizedValues;

    // Step 3: Apply attempt selection or composite aggregation
    const selectedValue = selectValue(config, normalizedValues, rawInput);
    auditTrail.selectedValue = selectedValue;

    // Step 4: Resolve context dimensions (age, variation)
    const context = resolveContext(config, student);
    auditTrail.ageUsed = context.age;

    // Step 5: Find matching norm group
    const normGroup = findNormGroup(config.norms, context);
    if (!normGroup) {
      throw new Error('No matching norm group found for context');
    }
    auditTrail.normGroupMatched = formatNormGroupKey(normGroup);

    // Step 6: Match value against norm ranges
    const classification = matchNorm(
      selectedValue,
      normGroup.ranges,
      config.classificationOrder,
      config.overlapResolution
    );
    auditTrail.classification = classification;

    if (!classification) {
      throw new Error(`Value ${selectedValue} does not match any norm range`);
    }

    // Step 7: Map classification to points
    if (config.inclusion.default !== 'ungraded') {
      const points = lookupPoints(classification, config.points);
      auditTrail.points = points;
    }

    return {
      testId: config.id,
      status: config.inclusion.default === 'ungraded' ? 'ungraded' : 'scored',
      rawInput,
      normalizedValue: selectedValue,
      selectedValue,
      classification,
      points: auditTrail.points,
      configVersion: config.configVersion,
      auditTrail,
    };
  } catch (error) {
    return {
      testId: config.id,
      status: 'invalid',
      rawInput,
      normalizedValue: null,
      selectedValue: null,
      classification: null,
      points: null,
      configVersion: config.configVersion,
      auditTrail,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Validate that the input matches the expected shape.
 */
function validateInputShape(config: TestConfig, input: RawActivityInput): void {
  const shape = config.inputShape;

  if (shape === 'scalar' && !('value' in input)) {
    throw new Error('Expected scalar input with "value" field');
  }

  if (shape === 'derived' && (!('weight' in input) || !('height' in input))) {
    throw new Error('Expected derived input with "weight" and "height" fields');
  }

  if (shape === 'repeated-attempts' && !('values' in input)) {
    throw new Error('Expected repeated-attempts input with "values" array');
  }

  if (shape === 'paired' && (!('left' in input) || !('right' in input))) {
    throw new Error('Expected paired input with "left" and "right" fields');
  }

  if (shape === 'structured' && (!('level' in input) || !('shuttle' in input))) {
    throw new Error('Expected structured input with "level" and "shuttle" fields');
  }
}

/**
 * Normalize input values based on test configuration.
 */
function normalizeInput(config: TestConfig, input: RawActivityInput): number[] {
  if (config.inputShape === 'derived') {
    // BMI calculation
    const derivedInput = input as { weight: number; height: number };
    const bmi = calculateBMI(derivedInput.weight, derivedInput.height);
    return [bmi];
  }

  if (config.inputShape === 'structured') {
    // Beep Test reduction
    const structuredInput = input as { level: number; shuttle: number };
    const level = reduceBeepTestToLevel(structuredInput.level, structuredInput.shuttle);
    return [level];
  }

  if (config.inputShape === 'scalar') {
    const scalarInput = input as { value: number };
    return [normalizeMeasurement(scalarInput.value, config)];
  }

  if (config.inputShape === 'repeated-attempts') {
    const attemptsInput = input as { values: number[] };
    return normalizeAttempts(attemptsInput.values, config);
  }

  if (config.inputShape === 'paired') {
    const pairedInput = input as { left: number; right: number };
    return [
      normalizeMeasurement(pairedInput.left, config),
      normalizeMeasurement(pairedInput.right, config),
    ];
  }

  throw new Error(`Unknown input shape: ${config.inputShape}`);
}

/**
 * Select the value to classify based on test configuration.
 */
function selectValue(
  config: TestConfig,
  normalizedValues: number[],
  rawInput: RawActivityInput
): number {
  if (config.inputShape === 'paired') {
    // Composite aggregation (Zipper)
    if (!config.compositeAggregation) {
      throw new Error('Paired input requires compositeAggregation config');
    }
    return aggregateComposite(
      normalizedValues[0],
      normalizedValues[1],
      config.compositeAggregation.defaultMode
    );
  }

  if (config.inputShape === 'repeated-attempts') {
    // Attempt selection
    if (!config.attempts) {
      throw new Error('Repeated-attempts input requires attempts config');
    }
    return selectAttempt(
      normalizedValues,
      config.attempts.defaultSelection,
      config.performanceDirection
    );
  }

  // Scalar, derived, or structured - just return the single value
  return normalizedValues[0];
}

/**
 * Resolve context dimensions for norm lookup.
 */
function resolveContext(
  config: TestConfig,
  student: StudentContext
): {
  sex?: 'male' | 'female';
  age?: number;
  ageBand?: { min: number; max: number };
  variation?: string;
} {
  const context: any = {};

  if (config.contextDimensions.sex) {
    context.sex = student.sex;
  }

  if (config.contextDimensions.age) {
    const age = calculateAge(student.dateOfBirth, student.assessmentDate);
    context.age = age;

    // Resolve age band
    const ageBands = config.norms
      .filter(n => n.ageBand)
      .map(n => n.ageBand!);
    
    const uniqueBands = Array.from(
      new Map(ageBands.map(b => [`${b.min}-${b.max}`, b])).values()
    );

    const ageBand = resolveAgeBand(age, config.id, uniqueBands);
    if (ageBand) {
      context.ageBand = ageBand;
    }
  }

  // Variation is provided in the raw input for Push-Up
  if (config.contextDimensions.variation && config.id === 'push-up') {
    // For Push-Up, variation comes from the input
    // This will be handled by the caller passing the variation in the input
    // For now, we'll need to extend the input types to include variation
  }

  return context;
}

/**
 * Format a norm group key for audit purposes.
 */
function formatNormGroupKey(group: any): string {
  const parts: string[] = [];
  if (group.sex) parts.push(`sex=${group.sex}`);
  if (group.variation) parts.push(`variation=${group.variation}`);
  if (group.ageBand) parts.push(`age=${group.ageBand.min}-${group.ageBand.max}`);
  return parts.join(', ') || 'default';
}