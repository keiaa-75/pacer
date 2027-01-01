# Pacer PFT Rulings and Implementation Decisions

**Project:** Pacer  
**Reference standard:** *CSPEAR Physical Fitness Test Standard*, dated September 18, 2024  
**Status:** Agreed project decisions, with explicitly marked implementation safeguards  
**Related document:** [`standard.md`](./standard.md)

---

## 1. Purpose and authority

This document records how Pacer will interpret, supplement, and implement the CSPEAR Physical Fitness Test Standard. It is separate from [`standard.md`](./standard.md), which transcribes the college's source document.

The distinction matters:

- **Source standard:** What the CSPEAR document actually says, including its omissions and inconsistencies.
- **Pacer ruling:** A correction or interpretation adopted so the application can produce consistent results.
- **Pacer implementation safeguard:** A technical or workflow rule used to avoid misleading results. It is not presented as an official college policy unless the college separately adopts it.

Where a ruling differs from the source, this document controls Pacer's calculations. The source text should not be silently rewritten to make it appear that the college originally stated the ruling.

The PAR-Q and PAR-Q+ questionnaire material is outside the current Pacer scope and is intentionally not reproduced here.

## 2. Agreed rules at a glance

| Area | Pacer rule |
|---|---|
| Step Test cadence | 24 complete four-beat cycles per minute (96 beats per minute) |
| Step Test recovery pulse | Remain standing; count for 60 seconds starting immediately after the test |
| Step Test women's 36–45 Above Average | 103–110, as printed in the source PDF |
| Sit-Up duration | One minute, replacing the source procedure's conflicting "until exhaustion" instruction |
| T-Test exact boundary values | 9.50 seconds (men) and 10.50 seconds (women) are Good |
| Overlapping norm ranges | Use the higher fitness classification when a result qualifies for more than one |
| Age 65 in Step Test and Sit-Up | 56–65; interpret the source's 65+ column as 66+ |
| Age below the youngest available band | Use the youngest available age band; do not mark the result as assumed |
| Push-Up after age 65 | Use the 60–65 band for ages 66 and above |
| Back Extension 9 to under 10 cm | Poor |
| Vertical Jump 30 cm (men) and 20 cm (women) | Poor |
| Length units | Use centimetres for norm classification; inch display is conversion-only |
| Rounding | Whole centimetres for Sit and Reach, Back Extension, and Vertical Jump; one decimal for BMI; halves round away from zero |
| Push-Up variation | Men use standard push-ups only; women use the standard or modified table matching the performed variation |
| Beep Test classification input | Last fully completed level; retain level/shuttle detail as raw data |
| Medicine Ball attempts | Exactly three attempts in total; select the best by default |
| Medicine Ball women's mean | 5.54 m, not the conflicting 5.74 m in the grading table |
| Zipper left/right | Higher result by default; allow higher, lower, or average selection |
| Repeated attempts | Best result by default; selection behavior is configurable per test |
| Low Planking | Record time using the Pacer procedure below; do not classify or award points |
| Overall average | Mean of included activity points, rounded to the nearest whole point; halves round up |

## 3. Norm interpretation and measurement rules

### 3.1 Step Test

**Cadence.** The three-minute Step Test uses 24 complete step cycles per minute. Each cycle consists of four beats: up, up, down, down. Set the metronome to 96 beats per minute.

**Recovery pulse.** Immediately after the three-minute test, the student remains standing. Begin counting the pulse immediately and count for one full minute (60 seconds). This post-test recovery heart rate is the value used for classification.

**Before-test pulse.** Preserve the before-test heart rate if it is collected, because the source score card provides a field for it. It is not used for the norm lookup or point calculation.

**Corrected source value.** For women aged 36–45, Above Average is 103–110. This is the value printed in the original PDF on page 5 and corrects the 103–111 transcription in the earlier project `docs/standard.md`.

### 3.2 Sit-Up duration

The source procedure says "until exhaustion," while the norm title says "1-Minute Sit-Up Test." Pacer uses a one-minute timed test. Count valid repetitions completed within 60 seconds. This makes the procedure agree with the norm table and score-card context.

### 3.3 T-Test boundary values

The source's printed ranges leave exact values 9.50 seconds for men and 10.50 seconds for women without a rating. Both values are classified as **Good**.

For classification, the effective ranges are:

- **Men:** Excellent below 9.50; Good from 9.50 through 10.50; Average above 10.50 through 11.50; Poor above 11.50.
- **Women:** Excellent below 10.50; Good from 10.50 through 11.50; Average above 11.50 through 12.50; Poor above 12.50.

The source procedure records T-Test time to the nearest tenth of a second. Classification should therefore use the recorded one-decimal time.

### 3.4 Overlapping rating ranges

When a norm table's inclusive endpoints cause a result to fall into two classifications, use the **higher fitness classification**. For example, where 39 push-ups appears in both Above Average and Good, classify it as Good.

This rule applies to overlapping ranges in Push-Up and Beep Test tables and to any other norm table with the same structural issue. It does not change values that are not actually overlapping.

The classification order is the fitness order used by the relevant table: Excellent (or the table's equivalent top label), Very Good, Good, Above Average, Average, Below Average, Fair, Poor, and Very Poor, as applicable. The engine must use each test's declared order rather than compare label text alphabetically.

### 3.5 Age-band boundaries and fallbacks

Age is calculated as the student's age on the assessment date, not the student's age today.

- In the Step Test and Sit-Up tables, age 65 belongs to the 56–65 band. The source's 65+ column is interpreted as **66+**.
- For a student younger than the youngest age band available for a test, use that test's youngest available band. Do not label the result "assumed."
- For Push-Up, a student aged 66 or older uses the 60–65 band. This is an explicit Pacer interpretation because the table does not provide a later band.
- Squat already provides a 60+ band.

Do not extrapolate or interpolate age norms. Apply only the stated fallback rules.

### 3.6 Missing values in Back Extension and Vertical Jump

- Back Extension results below 10 cm are Poor. This includes the previously uncovered interval from 9 cm to below 10 cm.
- Vertical Jump results of 30 cm for men and 20 cm for women are Poor. These values are assigned to the lowest classification rather than left unclassified.

For the relevant whole-centimetre inputs, the effective lowest bands are therefore:

- Back Extension: below 10 cm = Poor.
- Vertical Jump, men: 30 cm or below = Poor.
- Vertical Jump, women: 20 cm or below = Poor.

### 3.7 Units and conversion display

Centimetres are authoritative for the classification of Sit and Reach and Vertical Jump. Back Extension is also recorded and classified in centimetres.

The source's inch columns must not be used for classification. A future inch toggle is display-only:

- Convert the centimetre measurement to inches by dividing by 2.54.
- Display the converted value to one decimal place.
- If displaying norm limits in inches, convert the centimetre limits using the same conversion.
- Never use the rounded display value or the printed source inch column to determine a classification.

Medicine Ball distance remains in metres. Sprint and T-Test times remain in seconds.

### 3.8 Rounding and precision

Apply the following precision rules before norm lookup:

| Measurement | Pacer precision | Rule |
|---|---:|---|
| Sit and Reach | Whole cm | Round halves away from zero |
| Back Extension | Whole cm | Round halves away from zero |
| Vertical Jump | Whole cm | Round halves away from zero |
| BMI | One decimal | Round halves up to the next tenth; for positive BMI this is conventional half-up rounding |
| T-Test | One decimal second | As stated in the source procedure |
| 40-Meter Sprint | Two decimal seconds | As stated in the source procedure |
| Step Test recovery heart rate | Whole beats in 60 seconds | Record the count |
| Push-Up, Sit-Up, Squat | Whole repetitions | Record valid completed repetitions |
| Beep Test | Completed level plus shuttle detail | Use last fully completed level for norm lookup |
| Zipper Test | Preserve signed cm measurement to 0.1 cm | Do not apply the whole-centimetre rule |
| Medicine Ball | Preserve measured distance in metres | Do not introduce an extra rounding rule not stated by the source |

For signed Sit and Reach values, "halves away from zero" means, for example, +16.5 cm becomes +17 cm and -16.5 cm becomes -17 cm. This avoids language that could produce different results for negative reach values.

For an averaged Zipper result, retain enough precision to avoid premature rounding, then normalize to the test's 0.1 cm resolution before classification. The classification must not rely on a display-rounded value.

## 4. Test-specific rulings

### 4.1 Push-Up variation

The college rule is that men are not allowed to perform modified push-ups. Therefore:

- Men are scored using the men's standard Push-Up table only.
- Women may perform standard or modified push-ups.
- The performed variation must be recorded for every result.
- A woman's standard push-up result uses the women's standard table.
- A woman's modified push-up result uses the women's modified (knees) table.
- A men's modified push-up result is invalid for Pacer grading and must not be silently scored against another table.

The women's standard table on page 9 of the original PDF must be present in the completed `standard.md` and the norms data.

### 4.2 Beep Test

Store both:

- The last fully completed level, which is used for classification; and
- The level/shuttle detail reached when the student stopped, retained as raw assessment data.

Do not classify using a partially completed level. Where range endpoints overlap, apply the higher-classification rule in section 3.4.

### 4.3 40-Meter Sprint

The source gives three reference times and point values but does not define intervals between them. Pacer uses a **reach-the-mark** interpretation: a student must actually reach a reference time to earn its points.

| Recorded best time | Points |
|---|---:|
| 5.84 seconds or faster | 5 |
| Over 5.84 through 7.90 seconds | 3 |
| Over 7.90 through 9.04 seconds | 1 |
| Slower than 9.04 seconds | 0 |

The source allows three trials, records the best time to two decimal places, and requires at least five minutes of rest before the next trial. Since lower time is better, the default best-attempt selection is the minimum time.

### 4.4 Seated Medicine Ball Throw

The source gives a men's mean of 7.71 m and conflicting women's means: 5.54 m in the test norm on page 16 and 5.74 m in the grading table on page 23.

Pacer uses **5.54 m** for women because it appears in the test's norm statement alongside the cited source. Men's mean remains 7.71 m.

| Student category | Result | Classification | Points |
|---|---:|---|---:|
| Men | >7.71 m | Excellent | 6 |
| Men | =7.71 m | Average | 3 |
| Men | <7.71 m | Below Average | 1 |
| Women | >5.54 m | Excellent | 6 |
| Women | =5.54 m | Average | 3 |
| Women | <5.54 m | Below Average | 1 |

The equality case remains exactly as shown in the college's grading system. Do not invent bands around the mean.

The test uses **three attempts in total**: the initial attempt and two additional attempts. This resolves the source procedure's ambiguous wording "2–3 more times" and matches the three attempt fields on the score card. The greatest distance is the default selected result.

### 4.5 Zipper Test: left and right results

The source score card records separate left and right results and separate classifications.

Pacer's default overall Zipper result is the **higher** of the two signed measurements, because a greater overlap (or a smaller gap) is the better result. The implementation may expose three selection modes:

- Higher: use the numerically higher signed measurement.
- Lower: use the numerically lower signed measurement.
- Average: average the two signed measurements before classification.

The default is Higher. The selected raw measurement is classified once and mapped to points once. Do not average the two classification labels or the two point values.

The selectable mode changes the grade, so it should be controlled by the instructor as an assessment or section setting, not selected by an individual student. This is a Pacer integrity safeguard.

### 4.6 Multiple attempts

Attempt-selection behavior belongs in configuration data, not in test-specific branches inside the scoring engine.

- The default selection is **Best**.
- Best means the numerically highest result for higher-is-better tests and the numerically lowest result for lower-is-better tests.
- The configurable alternatives may be **Higher**, **Lower**, and **Average**. Higher means the numeric maximum; Lower means the numeric minimum. They do not universally mean better or worse: for Sprint and T-Test, a higher time is worse.
- Average means averaging the normalized raw attempt values first, then classifying the resulting measurement. It does not mean averaging the attempt classifications or points.
- The source score card provides up to three fields for Sit and Reach, Back Extension, T-Test, Vertical Jump, and Medicine Ball. The source procedure permits three trials for Sprint and T-Test, and as many attempts as needed for Vertical Jump. The attempt policy for each activity must be declared in its JSON configuration rather than assumed globally.
- Medicine Ball is specifically fixed at three total attempts under section 4.4.
- Zipper's left/right selection is a separate aggregation rule, not a repeated-attempt rule.

Use a per-test performance direction in JSON. For example, Sprint and T-Test are lower-is-better; Vertical Jump and Medicine Ball are higher-is-better. The engine derives the meaning of Best and Worst from that configuration.

### 4.7 Low Planking

The original document lists Low Planking in the CSPEAR Day 1 schedule but provides no test procedure, measurement instructions, norm, score-card field, or points. Pacer will record it as an **ungraded observation** and will not include it in the overall grade.

To make administration consistent, Pacer adopts the following operational procedure. This is a Pacer procedure, not a procedure transcribed from the college document:

1. Use a flat, non-slip exercise mat on a clear surface.
2. The student begins face down, supported by both forearms and toes. Position the elbows directly below the shoulders, forearms on the mat, and feet approximately hip-width apart.
3. The student raises the torso and legs so the head, shoulders, hips, and ankles form a generally straight line. Keep the head in a neutral position and the abdomen engaged.
4. Start the stopwatch once the student is in the correct hold position.
5. The student maintains the position without resting on the knees, shifting the torso to rest, or substantially raising or sagging the hips.
6. If the position is lost, the tester gives one clear correction cue. The student has up to 3 seconds to restore the position. Stop the timer if the student does not restore the position within 3 seconds, loses the position again after the correction, voluntarily stops, or reports pain, dizziness, or other distress.
7. Record the elapsed time to the nearest whole second.
8. Use one recorded hold per assessment session. Demonstrate the position before the attempt so the student understands the required form.

No classification, points, pass/fail status, or contribution to the final grade is produced for Low Planking. The raw time may be displayed in the student's history for descriptive progress tracking, with a note that the procedure is Pacer's interim standardization.

## 5. Test inclusion and grade calculation

### 5.1 Health-related activities

Pacer includes the following eight health-related activities in the graded battery:

1. BMI
2. 3-Minute Step Test
3. Sit and Reach
4. Back Extension
5. Zipper Test
6. Push-Up / Modified Push-Up, using an allowed variation and matching table
7. Sit-Up
8. Squat

Sit-Up is graded even though it is omitted from both suggested administration schedules. Its procedure, norm tables, score-card entry, and point mapping appear elsewhere in the source document.

BMI is included in the point average because the source grading system assigns it points.

### 5.2 Skill-related activities

The following five activities are included when administered:

1. Beep Test
2. 40-Meter Sprint
3. Agility T-Test
4. Vertical Jump
5. Seated Medicine Ball Throw

For CSPEAR students, Day 2 is required, so the five skill-related activities are part of the expected graded battery.

For non-CSPEAR students, Day 2 is optional. Include the skill-related activities that the class actually administers. Do not include an optional activity that the class did not administer.

### 5.3 Low Planking

Low Planking is recorded for CSPEAR students where administered, but remains ungraded and is excluded from the denominator of the overall grade.

### 5.4 Missing and unadministered activities

A class assessment must define its included activities before scoring. An optional activity that was not part of the class's administered battery is excluded from that assessment's denominator.

**Pacer implementation safeguard:** Do not silently convert a missing required result to zero, and do not silently remove it from the denominator. Mark the assessment incomplete until the required result is entered or an instructor records an explicit exemption or correction. This prevents missing data from artificially increasing or reducing a student's grade. Any future exemption policy should be documented separately and applied consistently.

### 5.5 Point conversion

Use the point tables in `standard.md`, subject to these label reconciliations:

| Test | Norm label | Point-table label | Pacer points |
|---|---|---|---:|
| 3-Minute Step Test | Good | Very Good | 5 |
| Sit and Reach | Super | Superior | 6 |
| Beep Test | Good | Above Average | 4 |

Other matching classifications use the point mappings printed in the source. Preserve the source's irregular scales; do not normalize every activity to a 0–5 or 0–6 scale.

Some tests do not use every possible point value. For example, Back Extension has no source point assignment for 2 or 0, and T-Test has no source point assignment for 4, 2, or 0. Do not fill those values by interpolation.

### 5.6 Overall average and grade equivalent

1. Determine the point score for each included and successfully scored activity.
2. Add those points.
3. Divide by the number of included graded activities with valid scores.
4. Round the average to the nearest whole number. Exact halves round up.
5. Use the rounded point value to determine the overall rating and grade equivalent.

Example from the agreed discussion:

\[
(5 + 4 + 4 + 4 + 3 + 4 + 4 + 3) / 8 = 31 / 8 = 3.875
\]

The average rounds to **4**, which corresponds to **Above Average**, grade range **92–94**, and equivalent **1.50**.

| Rounded average | Overall rating | Grade range | Equivalent |
|---:|---|---:|---:|
| 6 | Excellent | 98–100 | 1.0 |
| 5 | Very Good | 95–97 | 1.25 |
| 4 | Above Average | 92–94 | 1.50 |
| 3 | Average | 88–91 | 1.75 |
| 2 | Below Average | 84–87 | 2.0 |
| 1 | Poor | 80–83 | 2.25 |
| 0 | Very Poor | 76–79 | 2.50 |

Pacer's displayed overall rating list must include **Very Poor Fitness**, which is present in the grading table but omitted from the source score card's General Rating list.

## 6. JSON-driven scoring engine requirements

The scoring engine should implement generic operations. Test-specific values and behavior should be declared in JSON, not embedded as special-case `if` statements throughout the TypeScript code.

The engine still needs reusable logic for validation, normalization, aggregation, range matching, point lookup, and final-grade calculation. JSON describes what to do; the engine executes those generic operations.

### 6.1 Recommended per-test configuration fields

The final JSON format should be designed around fields such as:

- `id` and `displayName`
- `category` (health-related or skill-related)
- `unit` and `precision`
- `roundingMode`
- `performanceDirection` (`higher` or `lower`)
- `attempts.min`, `attempts.max`, and `attempts.selection` (`best`, `worst`, or `average`)
- `attempts.allowedSelections` (for example, `best`, `higher`, `lower`, and `average`)
- `resultAggregation` for composite results such as Zipper left/right (`higher`, `lower`, or `average`)
- `ageBands` and any declared fallback behavior
- `norms` and ordered rating labels
- `overlapResolution` (`higherRating`)
- `points` or a classification-to-points map
- `inclusion` by student group or assessment plan (`required`, `optional`, or `ungraded`)
- `sourceReference` and `rulingReferences`

### 6.2 Example configuration shape

This is an illustrative structure only, not a finalized norms file:

```json
{
  "id": "t-test",
  "displayName": "Agility T-Test",
  "category": "skill-related",
  "unit": "seconds",
  "precision": 1,
  "roundingMode": "half-up",
  "performanceDirection": "lower",
  "attempts": {
    "min": 1,
    "max": 3,
    "selection": "best",
    "allowedSelections": ["best", "higher", "lower", "average"]
  },
  "overlapResolution": "higherRating",
  "points": {
    "Excellent": 6,
    "Good": 5,
    "Average": 3,
    "Poor": 1
  }
}
```

The configuration should also include the relevant sex-specific norm ranges, source references, age-band rules where applicable, and class inclusion settings.

### 6.3 Evaluation order

Use a predictable processing order:

1. Validate the raw input and required context.
2. Normalize every attempt into the test's canonical unit and precision.
3. Apply the configured attempt or side aggregation rule.
4. Resolve age and other norm dimensions using the configured fallback rules.
5. Match the selected measurement against the norm ranges, applying overlap resolution.
6. Map the classification to points.
7. Determine whether the activity belongs in the assessment's grade calculation.
8. Aggregate activity points and calculate the overall grade when the assessment is complete.

### 6.4 Raw data and versioning

Raw observations must remain the source of truth. Preserve original attempts, left/right measurements, units as entered, assessment date, and relevant test context. Computed classifications and points are derived data.

Every computed assessment should identify the versions of the standards, rulings, and norms configuration used to produce it. Updating the norms later must not silently change previously issued historical results. Recalculation should be explicit and traceable.

## 7. Items to verify during implementation

These are implementation checks rather than additional changes to the agreed scoring policy:

1. Ensure every interval is represented with explicit inclusive/exclusive boundaries. Do not rely on ambiguous strings such as `10–19` in executable configuration.
2. Test every shared endpoint and every gap identified in this document.
3. Test negative Sit and Reach rounding, particularly values ending in `.5`.
4. Verify that `Best` chooses the minimum for Sprint and T-Test, and the maximum for higher-is-better tests.
5. Verify that an averaged attempt or Zipper value is computed from raw normalized measurements before classification.
6. Verify that non-CSPEAR optional activities are included only when the class administered them.
7. Verify that Low Planking never contributes points or changes the overall denominator.
8. Verify that an incomplete required assessment cannot display a final grade as though it were complete.
9. Verify that the source's omitted Very Poor general-rating label is present in Pacer's overall result display.
10. Verify that Medicine Ball's women's threshold is 5.54 m everywhere in the executable configuration, despite the 5.74 m source grading-table entry.

---

## 8. Decision provenance

The rulings above consolidate the decisions recorded in the Pacer/Claude discussion and the original CSPEAR PDF. In particular:

- Norm, age, rounding, unit, and test-inclusion decisions were established in the first part of the discussion.
- The grading framework was corrected after inspecting the original score card and suggested grading tables on printed pages 18–23.
- The sprint reach-the-mark rule, label reconciliations, best-attempt default, women's Medicine Ball mean, and Zipper selection behavior were agreed in the final exchanges.
- The Low Planking procedure in section 4.7 is newly written for consistent Pacer recording because the source schedule names the activity without providing a protocol.

These rulings are implementation decisions for Pacer. They should not be described as an officially amended CSPEAR standard unless the college formally adopts them.
