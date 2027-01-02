# Scoring Configurations

This directory contains JSON configuration files that define test norms, assessment plans, and grading scales. The scoring engine reads these configurations at runtime; no test-specific logic is hardcoded in the engine.

## Structure

```
configs/
├── tests/                # Individual test configurations
│   ├── bmi.json
│   ├── step-test.json
│   ├── sit-and-reach.json
│   ├── back-extension.json
│   ├── zipper.json
│   ├── push-up.json
│   ├── sit-up.json
│   ├── squat.json
│   ├── beep-test.json
│   ├── sprint.json
│   ├── t-test.json
│   ├── vertical-jump.json
│   ├── medicine-ball.json
│   ├── low-planking.json
│   └── validation.test.ts
├── plans/                # Assessment plans
│   ├── health-related.json
│   ├── skill-related-cspear.json
│   ├── skill-related-non-cspear.json
│   └── low-planking.json
├── grading/              # Overall grading scale
│   └── overall-grading.json
├── types.ts              # TypeScript type definitions
└── validation.ts         # Zod validation schema
```

## Test Configurations (`tests/`)

Each test configuration file defines:
- Test identity, category, and description
- Input shape (scalar, derived, repeated-attempts, paired, structured)
- Canonical unit, precision, and rounding mode
- Performance direction (higher-is-better or lower-is-better)
- Attempt limits and selection mode
- Context dimensions (sex, age, variation)
- Norm ranges with explicit boundaries
- Classification-to-point mappings
- Inclusion status (required, optional, ungraded)
- Source and ruling references

See **[tests/README.md](./tests/README.md)** for details on individual test files.

## Assessment Plans (`plans/`)

Assessment plans define which tests are included in a battery:
- **health-related.json** — 8 required health-related tests
- **skill-related-cspear.json** — 5 required skill-related tests (CSPEAR students)
- **skill-related-non-cspear.json** — 5 optional skill-related tests (non-CSPEAR students)
- **low-planking.json** — Ungraded observation (CSPEAR Day 1 only)

## Grading Scale (`grading/`)

Defines the overall rating and grade equivalent mapping:
- Rounded average points (0–6)
- Overall rating (Excellent, Very Good, ..., Very Poor)
- Grade range (98–100, 95–97, ..., 76–79)
- Grade equivalent (1.00, 1.25, ..., 2.50)

## Type Definitions (`types.ts`)

TypeScript interfaces for:
- `TestConfig` — Test configuration structure
- `AssessmentPlan` — Assessment plan structure
- `GradingScale` — Grading scale structure
- Enums: `PerformanceDirection`, `RoundingMode`, `AttemptSelectionMode`, `InclusionStatus`, `InputShape`

## Validation (`validation.ts`)

Zod schema for runtime validation of JSON configurations:
- Required fields and types
- Numeric boundary constraints
- Age band non-overlap
- Point mapping consistency
- Ungraded tests cannot have points
- Input shape requirements

## Related Documentation

- **[docs/scoring-schema.md](../../../../docs/scoring-schema.md)** — Schema design document
- **[docs/rulings.md](../../../../docs/rulings.md)** — Scoring rules and decisions
- **[../README.md](../README.md)** — Scoring module overview
- **[tests/README.md](./tests/README.md)** — Individual test configuration files