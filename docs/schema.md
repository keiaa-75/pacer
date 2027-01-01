# Pacer Scoring Configuration Schema Design

## 1. Overview & Principles
This document defines the JSON schema used to configure the Pacer scoring engine. The schema is designed to be purely declarative. The TypeScript scoring engine will execute generic operations (normalization, aggregation, range matching, point lookup) driven entirely by these JSON configurations.

**Design Principles:**
*   **Explicit Boundaries:** Ranges use explicit numeric bounds and inclusive/exclusive flags. Ambiguous strings like `10–19` are never used.
*   **Finite Vocabulary:** Operations (e.g., `higher`, `lower`, `average`) and selection modes are restricted to a predefined set.
*   **No Executable Code:** JSON describes parameters and selects supported strategies; it never contains executable JavaScript or arbitrary formulas.
*   **Separation of Concerns:** Test definitions are separated from assessment plans and the overall grading scale.

## 2. Handling Special Cases
The schema accommodates complex test rules without hardcoding test-specific logic in the engine:

*   **Push-Up Variations:** The `contextDimensions` object includes a `variation` array (e.g., `['standard', 'modified']`). The `norms` array contains `NormGroup` entries filtered by `sex`, `ageBand`, and `variation`. The engine simply filters the norm groups based on the student's sex and the recorded variation. Men will only have `standard` norms; women will have both.
*   **Beep Test Structured Input:** The `inputShape` is set to `'structured'`. An `inputReduction` field specifies the strategy (`beep-test-completed-level`). The engine uses this typed strategy to extract the scalar "last fully completed level" from the raw `{ level, shuttle }` input before performing the standard scalar norm lookup.
*   **Medicine Ball Three Attempts & Exact Mean:** The `attempts` object enforces `min: 3` and `max: 3`. For the norm ranges, the exact equality to the mean (e.g., 7.71m for men) is represented by a range where `min` and `max` are identical, and both `minInclusive` and `maxInclusive` are `true`.

## 3. Validation Strategy
To catch malformed ranges, unsupported combinations, and missing point mappings before they can produce a grade, we will use **Zod** for runtime validation. 
*   **Why Zod?** It is lightweight, works seamlessly in both the browser and Node/Vitest, integrates natively with TypeScript types, and provides clear, actionable error messages for invalid JSON configurations.
*   **Validation Checks:** The Zod schema will verify that all interval boundaries are logically sound (min < max), classification orders are explicit, every scored classification has an intentional point mapping (or is intentionally omitted), and ungraded tests cannot contain points.

## 4. Traceability Map
Every field in the schema maps directly to the authoritative project references.

| Schema Field | Source / Ruling Reference |
| :--- | :--- |
| `id`, `displayName`, `category` | `standard.md` (Test battery sections & schedules) |
| `canonicalUnit`, `precision`, `roundingMode` | `rulings.md` (Section 3.8 Rounding and precision) |
| `performanceDirection` | `rulings.md` (Section 4.6 Multiple attempts) |
| `attempts` (min/max/selection) | `standard.md` (Procedures) & `rulings.md` (Section 4.6) |
| `compositeAggregation` | `rulings.md` (Section 4.5 Zipper Test left/right) |
| `auxiliaryInputs` | `rulings.md` (Section 3.1 Step Test before-test pulse) |
| `contextDimensions` | `standard.md` (Norm table axes) |
| `norms` (ranges, boundaries) | `standard.md` (Norm tables) & `rulings.md` (Sections 3.4, 3.6) |
| `points` | `standard.md` (Suggested Grading System) & `rulings.md` (Section 5.5) |
| `inclusion` | `standard.md` (Schedules) & `rulings.md` (Section 5 Test inclusion) |
| `overlapResolution` | `rulings.md` (Section 3.4 Overlapping rating ranges) |
| `sourceReference`, `rulingReferences` | Provenance tracking for auditability |

## 5. Open Questions / Unresolved Decisions
There are no remaining *scoring* decisions that cannot be represented faithfully by this schema. All ambiguities from the source document (e.g., missing boundary values, conflicting Medicine Ball means, Step Test age labels) have been resolved in `rulings.md` and are explicitly captured by the schema's boundary flags and context dimensions. 

Procedural safeguards (e.g., verifying valid push-up form, medical clearance, partner confirmation) are administrative workflows and do not belong in the scoring schema.