# Scoring Engine Tests

This directory contains the Vitest test suite for the Pacer scoring engine. Tests prove the engine against the CSPEAR standard and Pacer rulings, especially at boundaries.

## Test Files

| File | Coverage |
| :--- | :--- |
| `boundaries.test.ts` | Every range start/end for all 13 tests, including intentional gaps |
| `rounding.test.ts` | Halves away from zero (Sit/Reach, Back Ext, VJ), half-up (BMI), negative halves |
| `age-fallback.test.ts` | Age 65/66 for Step/Sit-Up, age 66+ for Push-Up, youngest-band fallback |
| `attempts.test.ts` | Best=min for lower-is-better, best=max for higher-is-better, Medicine Ball 3 attempts |
| `zipper-aggregation.test.ts` | Higher mode, aggregation before classification, symmetric inputs |
| `strategies.test.ts` | Beep Test level reduction, Step Test pulse, Medicine Ball equality-to-mean |
| `assessment.test.ts` | Completeness, Low Planking exclusion, incomplete handling, overall rounding, all 7 ratings, reproducibility |
| `push-up-variation.test.ts` | Men's standard (pass), men's modified (reject), women's standard/modified (pass) |

## Test Categories

### Boundary Conditions

Tests every range start and end for all tests, including:
- Immediately below, exactly at, and immediately above each boundary
- Intentional overlaps (e.g., Push-Up 39 reps → Good via `higherRating`)
- Intentional gaps (e.g., Back Extension missing 2 or 0 points)

### Rounding Rules

Tests rounding behavior:
- Sit and Reach: halves away from zero (e.g., +16.5 → +17, -16.5 → -17)
- BMI: half-up rounding to one decimal
- Back Extension, Vertical Jump: halves away from zero

### Age-Band Boundaries

Tests age resolution and fallback rules:
- Age 65 belongs to 56–65 band (Step Test, Sit-Up)
- Age 66+ uses 60–65 band (Push-Up)
- Ages below youngest band use youngest band

### Attempt Selection

Tests attempt selection modes:
- `best` = minimum for lower-is-better (Sprint, T-Test)
- `best` = maximum for higher-is-better (Vertical Jump, Medicine Ball)
- Medicine Ball: exactly 3 attempts

### Composite Aggregation

Tests Zipper left/right aggregation:
- Default mode: higher (numerically greater signed value)
- Aggregation occurs **before** classification (not averaging classifications)

### Specialized Strategies

Tests specialized calculations:
- Beep Test: completed-level reduction (level 7, shuttle 3 → classified as level 7)
- Step Test: post-test pulse used, pre-test pulse ignored
- Medicine Ball: equality-to-mean (exactly 5.54 m for women → Average, 3 pts)

### Assessment Completeness

Tests assessment-level logic:
- Complete assessment: all required activities scored, overall grade calculated
- Low Planking: excluded from denominator, no overall grade
- Incomplete assessment: missing required activity → `status: 'incomplete'`, no overall grade
- Overall rounding: halves round up (e.g., 3.5 → 4 → Above Average)
- All 7 overall ratings verified

### Push-Up Variations

Tests Push-Up variation handling:
- Men: standard only (modified rejected as invalid)
- Women: standard or modified (both score against respective tables)
- Variation required in input; missing variation rejected

## Running Tests

```bash
npm test
```

Or for watch mode:

```bash
npm run test:watch
```

## Test Principles

- **Hand-calculated fixtures.** Expected values are derived from `standard.md` and `rulings.md`, not duplicated from engine logic.
- **Explicit boundaries.** Tests cover every range start/end, not just happy paths.
- **Audit trail verification.** Tests check that raw inputs and intermediate values are preserved.
- **No silent failures.** Tests verify that invalid inputs produce explicit error states.

## Related Documentation

- **[docs/rulings.md](../../../../docs/rulings.md)** — Scoring rules and decisions
- **[docs/standard.md](../../../../docs/standard.md)** — Source standard transcription
- **[../README.md](../README.md)** — Scoring module overview
- **[configs/tests/README.md](../configs/tests/README.md)** — Test configuration files