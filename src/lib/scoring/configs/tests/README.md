# Test Configurations

This directory contains JSON configuration files for each of the 14 Pacer physical fitness tests (13 graded + 1 ungraded observation).

## Test Files

| File | Test | Category | Input Shape |
| :--- | :--- | :--- | :--- |
| `bmi.json` | BMI | health-related | derived |
| `step-test.json` | 3-Minute Step Test | health-related | scalar |
| `sit-and-reach.json` | Sit and Reach | health-related | repeated-attempts |
| `back-extension.json` | Back Extension | health-related | repeated-attempts |
| `zipper.json` | Zipper Test | health-related | paired |
| `push-up.json` | Push-Up / Modified Push-Up | health-related | scalar |
| `sit-up.json` | Sit-Up | health-related | scalar |
| `squat.json` | Squat Test | health-related | scalar |
| `beep-test.json` | Beep Test | skill-related | structured |
| `sprint.json` | 40-Meter Sprint | skill-related | repeated-attempts |
| `t-test.json` | Agility T-Test | skill-related | repeated-attempts |
| `vertical-jump.json` | Vertical Jump | skill-related | repeated-attempts |
| `medicine-ball.json` | Seated Medicine Ball Throw | skill-related | repeated-attempts |
| `low-planking.json` | Low Planking | observation | scalar |

## Configuration Structure

Each test configuration includes:

### Identity
- `id` — Unique identifier (e.g., `"bmi"`, `"step-test"`)
- `displayName` — Human-readable name
- `category` — `"health-related"`, `"skill-related"`, or `"observation"`
- `description` — Brief test description

### Input & Measurement
- `inputShape` — `"scalar"`, `"derived"`, `"repeated-attempts"`, `"paired"`, or `"structured"`
- `canonicalUnit` — Unit of measurement (e.g., `"cm"`, `"bpm"`, `"repetitions"`)
- `precision` — Decimal places for normalization
- `roundingMode` — `"half-away-from-zero"`, `"half-up"`, or `"none"`
- `performanceDirection` — `"higher"` or `"lower"`

### Attempts & Aggregation
- `attempts` — Min/max attempts and selection mode (for repeated-attempts)
- `compositeAggregation` — Left/right aggregation mode (for paired inputs like Zipper)
- `auxiliaryInputs` — Additional inputs not used for scoring (e.g., Step Test pre-test pulse)

### Context & Norms
- `contextDimensions` — Required context (sex, age, variation)
- `norms` — Array of norm groups with ranges and classifications
- `classificationOrder` — Fitness order for overlap resolution

### Points & Inclusion
- `points` — Classification-to-point mapping
- `inclusion.default` — `"required"`, `"optional"`, or `"ungraded"`

### Provenance
- `sourceReference` — Link to `standard.md` section
- `rulingReferences` — Links to `rulings.md` sections
- `configVersion` — Configuration version for reproducibility

## Example: Zipper Test

```json
{
  "id": "zipper",
  "displayName": "Zipper Test",
  "category": "health-related",
  "inputShape": "paired",
  "canonicalUnit": "cm",
  "precision": 1,
  "roundingMode": "none",
  "performanceDirection": "higher",
  "compositeAggregation": {
    "dimensions": ["left", "right"],
    "defaultMode": "higher",
    "allowedModes": ["higher", "lower", "average"]
  },
  "contextDimensions": {},
  "norms": [
    {
      "ranges": [
        { "min": 6.0, "minInclusive": true, "classification": "Excellent" },
        { "min": 4.0, "minInclusive": true, "max": 5.9, "maxInclusive": true, "classification": "Very Good" },
        ...
      ]
    }
  ],
  "classificationOrder": ["Excellent", "Very Good", "Good", "Fair", "Needs Improvement", "Poor"],
  "points": {
    "Excellent": 5,
    "Very Good": 4,
    "Good": 3,
    "Fair": 2,
    "Needs Improvement": 1,
    "Poor": 0
  },
  "inclusion": { "default": "required" },
  "sourceReference": "standard.md#33-zipper-test",
  "rulingReferences": ["rulings.md#45-zipper-test-left-and-right-results"],
  "configVersion": "1.0.0"
}
```

## Validation

All test configurations are validated by:
- **Zod schema** in `../validation.ts` — Structural validation
- **Vitest tests** in `validation.test.ts` — Range, age band, and point mapping validation

## Related Documentation

- **[docs/scoring-schema.md](../../../../../docs/scoring-schema.md)** — Schema design document
- **[docs/rulings.md](../../../../../docs/rulings.md)** — Scoring rules and decisions
- **[docs/standard.md](../../../../../docs/standard.md)** — Source standard transcription
- **[../README.md](../README.md)** — Configuration directory overview
- **[../../README.md](../../README.md)** — Scoring module overview