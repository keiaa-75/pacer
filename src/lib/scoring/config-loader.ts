import type { TestConfig, AssessmentPlan, GradingScale } from './configs/types';
import { TestConfigSchema, AssessmentPlanSchema, GradingScaleSchema } from './configs/validation';

/**
 * Load and validate a test configuration from JSON.
 */
export function loadTestConfig(json: unknown): TestConfig {
  const result = TestConfigSchema.safeParse(json);
  if (!result.success) {
    throw new Error(`Invalid test config: ${result.error.message}`);
  }
  return result.data;
}

/**
 * Load and validate an assessment plan from JSON.
 */
export function loadAssessmentPlan(json: unknown): AssessmentPlan {
  const result = AssessmentPlanSchema.safeParse(json);
  if (!result.success) {
    throw new Error(`Invalid assessment plan: ${result.error.message}`);
  }
  return result.data;
}

/**
 * Load and validate a grading scale from JSON.
 */
export function loadGradingScale(json: unknown): GradingScale {
  const result = GradingScaleSchema.safeParse(json);
  if (!result.success) {
    throw new Error(`Invalid grading scale: ${result.error.message}`);
  }
  return result.data;
}

/**
 * Load multiple test configurations.
 */
export function loadTestConfigs(jsonArray: unknown[]): Map<string, TestConfig> {
  const configs = new Map<string, TestConfig>();
  for (const json of jsonArray) {
    const config = loadTestConfig(json);
    configs.set(config.id, config);
  }
  return configs;
}