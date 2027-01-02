# Pacer Technical Documentation

## Problem

The Physical Fitness Test (PFT) results at the Cavite State University are recorded and scoured by hand. For each student, they convert units, compute BMI, then look up up to 13 norm tables split by sex and age, convert each rating into points, and average those into a final grade. A class of 40 means hundreds of lookups per testing period, and each one can be misread.

The results also stop at the paper score card. Students take the PFT at the start and end of every FITT subject, but there is no easy way to compare those results over time. Students can’t see whether they improved, let alone how to.

Finally, the CSPEAR PFT Standard (as of September 2024\) has gaps and inconsistencies, such as missing age brackets, overlapping ranges, and conflicting values for the same test. Instructors and/or students currently resolve these case by case, so two instances can grade the same result differently.

## Objectives

1. **Automate scoring:** Convert results into classifications, points, and a final grade exactly as the CSPEAR PFT Standard defines them, with no manual lookups.  
2. **Keep a lasting record:** Store every student’s results across semesters so pre-tests and post-tests can be compared.  
3. **Give instructors visibility:** Show each class’s progress and results at a glance, and let instructors take the data out for their own records.  
4. **Protect student data:** Limit access to CvSU accounts and to the people who need each record, in line with the Data Privacy Act (RA 10173).  
5. **Make the standard consistent:** Produce one verified, unambiguous version of the PFT norms, plus a list of issues in the manual that still need looking into.

## Technical components

The app is a SvelteKit single-page app backed by Firebase. All scoring is done on the client-side so it runs on Firebase’s free plan.

| Component | Choice | Role |
| :---- | :---- | :---- |
| Frontend | SvelteKit (@sveltejs/adapter-vercel) | Pages, components, and file-based routing; readable for anyone who knows HTML, CSS, and JS |
| Language | TypeScript | Catch mistakes where math is; keep components approachable |
| Styling | Cascading Style Sheets | Consistent, mobile-first look |
| Authentication | Firebase Authentication, Google sign-in | Only CvSU accounts can sign in |
| Database | Cloud Firestore (NoSQL) | Store students, sections, test sessions, and results; security rules limit who reads and writes each record |
| Scoring engine | TypeScript | Unit conversion, BMI, classification, points, and final grade. |
| Norms data | JavaScript Object Notation | The source of every norm table and grading scales |
| Testing | Vitest | Checks the engine against hand-computed expected results |
| Export | SheetJS | Excel and CSV downloads for instructors |
| Hosting | Vercel | Serves the built app |
| Version control  | Git and GitHub | Code, issues, and the bug tracker |

## Documentation Index

### Authoritative References

- **[standard.md](./standard.md)** — Transcription of the CSPEAR Physical Fitness Test Standard (September 18, 2024). Preserves source procedures, tables, and inconsistencies.
- **[rulings.md](./rulings.md)** — Pacer's accepted corrections, interpretations, and implementation safeguards. Controls calculations where rulings differ from the source standard.

### Implementation Documentation

- **[scoring-schema.md](./scoring-schema.md)** — JSON schema design for test configurations. Defines how norms, ranges, points, and inclusion rules are represented.
- **[data-model.md](./data-model.md)** — Firestore collection structure, core workflows, and access matrix. Defines how students, instructors, sections, sessions, and assessments are stored and secured.
- **[architecture.mmd](./architecture.mmd)** — High-level application architecture diagram.

### Source Code Documentation

- **[src/lib/scoring/README.md](../src/lib/scoring/README.md)** — Scoring module overview, entry points, and module responsibilities.
- **[src/lib/scoring/configs/README.md](../src/lib/scoring/configs/README.md)** — Configuration file structure and validation.
- **[src/lib/scoring/configs/tests/README.md](../src/lib/scoring/configs/tests/README.md)** — Individual test configuration files (BMI, Step Test, etc.).
- **[src/lib/scoring/strategies/README.md](../src/lib/scoring/strategies/README.md)** — Specialized calculation strategies (BMI, Beep Test).
- **[src/lib/scoring/tests/README.md](../src/lib/scoring/tests/README.md)** — Vitest test suite for the scoring engine.

## Development Phases

The project follows a phased implementation roadmap:

1. **Phase 0** — Repository and specification audit
2. **Phase 1** — Design the scoring configuration schema
3. **Phase 2** — Populate the JSON configurations
4. **Phase 3** — Validate configuration integrity
5. **Phase 4** — Implement the TypeScript scoring engine
6. **Phase 5** — Build the Vitest suite
7. **Phase 6** — Define the application data model and workflows
8. **Phase 7** — Build application workflows and infrastructure
9. **Phase 8** — Pilot, compare, and deploy

Each phase has deliverables and exit conditions. Work proceeds in dependency order.

## Key Principles

- **Scoring is client-side.** No server-side scoring, Cloud Functions, or API routes.
- **Scoring module is independent.** No dependencies on Svelte, Firebase, or browser APIs. Testable in Node/Vitest.
- **JSON drives behavior.** Test-specific thresholds, units, and rules belong in configuration, not hardcoded branches.
- **Raw results are the source of truth.** Classifications and grades are derived.
- **Historical reproducibility.** Every assessment traces to the exact configuration version that produced it.
- **No silent defaults.** Missing data produces explicit incomplete/invalid states, not misleading grades.