# Specialized Strategies

This directory contains specialized calculation strategies for tests that require genuinely different calculations beyond the generic scoring pipeline.

## Purpose

The scoring engine uses generic operations (normalization, range matching, point lookup) for most tests. However, some tests require specialized calculations:

- **BMI** — Derived measurement (weight / height²)
- **Beep Test** — Structured input reduction (level/shuttle → completed level)

These strategies are implemented as small, explicit, typed functions selected by configuration. They do not use `eval` or arbitrary formulas.

## Strategy Files

### `bmi.ts`

Calculates Body Mass Index from weight and height.

```typescript
export function calculateBMI(weight: number, height: number): number
```

**Parameters:**
- `weight` — Weight in kilograms
- `height` — Height in meters

**Returns:**
- BMI rounded to 1 decimal place using half-up rounding

**Example:**
```typescript
const bmi = calculateBMI(70, 1.75); // 22.9
```

**Ruling reference:** [rulings.md §3.8](../../../../docs/rulings.md#38-rounding-and-precision)

### `beep-test.ts`

Reduces Beep Test structured input to the last fully completed level.

```typescript
export function reduceBeepTestToLevel(level: number, shuttle: number): number
```

**Parameters:**
- `level` — Last level reached
- `shuttle` — Shuttle count within that level

**Returns:**
- The last fully completed level (shuttle detail is preserved in raw data but not used for classification)

**Example:**
```typescript
const completedLevel = reduceBeepTestToLevel(7, 3); // 7
```

**Ruling reference:** [rulings.md §4.2](../../../../docs/rulings.md#42-beep-test)

## Design Principles

- **Explicit and typed.** Each strategy is a small function with clear inputs and outputs.
- **Selected by configuration.** The engine calls the appropriate strategy based on `inputShape` and `inputReduction` fields in the test config.
- **No arbitrary formulas.** Strategies are implemented in TypeScript, not loaded from JSON.
- **Testable in isolation.** Each strategy can be unit-tested independently.

## Related Documentation

- **[docs/rulings.md](../../../../docs/rulings.md)** — Scoring rules and decisions
- **[../README.md](../README.md)** — Scoring module overview