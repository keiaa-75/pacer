# Scoring Module

The scoring module implements the Pacer Physical Fitness Test scoring engine. It is a standalone TypeScript module with zero dependencies on Svelte, Firebase, or browser APIs.

## Purpose

- Accept raw activity inputs and student context
- Apply normalization, rounding, and attempt selection
- Match values against norm tables
- Map classifications to points
- Calculate overall grades
- Return structured results with audit trails

## Entry Points

### `index.ts`

Public API for the scoring module. Exports:
- `scoreActivity()` — Score a single activity
- `scoreAssessment()` — Score a complete assessment (all activities in a plan)
- Configuration loaders (`loadTestConfig`, `loadAssessmentPlan`, `loadGradingScale`)
- Utility functions (age calculation, rounding, normalization)

### `engine.ts`

Core scoring pipeline:
1. Validate input shape
2. Normalize measurements
3. Apply attempt selection or composite aggregation
4. Resolve context (age, sex, variation)
5. Match against norm ranges
6. Map classification to points
7. Return structured result with audit trail

### `assessment.ts`

Assessment-level orchestration:
- Scores all activities in a plan
- Handles missing/exempt activities
- Calculates overall grade (average points, rounded, mapped to rating)
- Returns incomplete status if required activities are missing

## Module Structure

```
src/lib/scoring/
├── index.ts              # Public API
├── engine.ts             # Core scoring pipeline
├── assessment.ts         # Assessment orchestration
├── config-loader.ts      # JSON config loading and validation
├── types.ts              # Runtime types (inputs, results, contexts)
├── rounding.ts           # Rounding operations (half-away-from-zero, half-up)
├── age.ts                # Age calculation and band resolution
├── normalize.ts          # Measurement normalization
├── attempts.ts           # Attempt selection (best, higher, lower, average)
├── composite.ts          # Composite aggregation (Zipper left/right)
├── norm-match.ts         # Norm range matching and overlap resolution
├── points.ts             # Classification-to-point lookup
├── configs/              # JSON configuration files
│   ├── tests/            # Individual test configs (BMI, Step Test, etc.)
│   ├── plans/            # Assessment plans (health-related, skill-related)
│   ├── grading/          # Overall grading scale
│   ├── types.ts          # Config type definitions
│   └── validation.ts     # Zod validation schema
├── strategies/           # Specialized calculation strategies
│   ├── bmi.ts            # BMI calculation
│   └── beep-test.ts      # Beep Test level reduction
└── tests/                # Vitest test suite
    ├── boundaries.test.ts
    ├── rounding.test.ts
    ├── age-fallback.test.ts
    ├── attempts.test.ts
    ├── zipper-aggregation.test.ts
    ├── strategies.test.ts
    ├── assessment.test.ts
    └── push-up-variation.test.ts
```

## Design Constraints

- **No app dependencies.** Pure TypeScript, testable in Node.
- **No hidden defaults.** Age, sex, units, and attempt limits come from config or explicit inputs.
- **No executable code in JSON.** JSON selects from implemented strategies; no `eval` or arbitrary formulas.
- **Generic operations.** Reused across tests; specialized strategies only where genuinely different calculations are needed.
- **Structured outcomes.** Returns explicit incomplete/invalid states; never produces misleading grades.
- **Audit trail.** Preserves raw inputs and intermediate values for reproducibility.

## Related Documentation

- **[docs/overview.md](../../../docs/overview.md)** — Project overview and technical stack
- **[docs/scoring-schema.md](../../../docs/scoring-schema.md)** — JSON schema design
- **[docs/rulings.md](../../../docs/rulings.md)** — Scoring rules and implementation decisions
- **[configs/README.md](./configs/README.md)** — Configuration file structure
- **[strategies/README.md](./strategies/README.md)** — Specialized calculation strategies
- **[tests/README.md](./tests/README.md)** — Vitest test suite