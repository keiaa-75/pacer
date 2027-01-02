# Pacer Application Data Model and Workflows

This document defines the logical data model, Firestore collection structure, core workflows, and access matrix for the Pacer application. It is derived from agreed project decisions and ensures that authorization and data integrity are enforced at the database level.

## 1. Firestore Collection Model

### `users`
Stores user profiles, roles, and consent status.
```json
{
  "uid": "string", // Firebase Auth UID
  "role": "student" | "instructor",
  "studentId": "string", // Required for students
  "name": "string",
  "sex": "male" | "female", // Immutable; requires admin DB request to change
  "dob": "timestamp", // Trusted as entered
  "program": "string",
  "sectionId": "string", // Reference to sections collection. Students belong to exactly one section.
  "consentGiven": "boolean", // Must be true before data collection
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### `sections`
Represents a class. Persists across semesters.
```json
{
  "id": "string",
  "name": "string", // e.g., "FITT 1 - Section A"
  "program": "string", // e.g., "BS Computer Science"
  "instructorId": "string", // Reference to users collection
  "semester": "string", // Manual input for MVP (e.g., "1st Sem 2027-2028")
  "description": "string", // Optional descriptive field
  "createdAt": "timestamp"
}
```

### `sessions`
Represents an assessment event (e.g., Day 1 Health-Related, Day 2 Skill-Related).
```json
{
  "id": "string",
  "sectionId": "string",
  "planId": "string", // e.g., "health-related", "skill-related-cspear"
  "instructorId": "string",
  "sessionType": "pre" | "post" | "regular",
  "linkedSessionId": "string", // Optional: explicitly links a pre-test to a post-test
  "status": "draft" | "active" | "complete", // Instructor can reopen from 'complete' to 'active'
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### `assessments` (Results)
Stores individual test results for a student within a session. Preserves raw data, computed results, and audit history.
```json
{
  "id": "string",
  "sessionId": "string",
  "studentId": "string",
  "testId": "string", // e.g., "push-up", "zipper"
  "rawInput": "object", // e.g., { value: 30, variation: "standard" } or { left: 3.5, right: 2.0 }
  "computed": {
    "classification": "string | null",
    "points": "number | null"
  },
  "configVersion": "string", // e.g., "1.0.0", ensures historical reproducibility
  "status": "pending" | "flagged" | "approved" | "exempt",
  "exemptionReason": "string | null", // Required if status is "exempt"
  "auditTrail": [
    {
      "action": "created" | "corrected" | "approved" | "flagged",
      "actorId": "string",
      "timestamp": "timestamp",
      "previousValue": "object | null",
      "newValue": "object | null",
      "reason": "string | null"
    }
  ],
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

---

## 2. Core Workflows

### A. Onboarding & Consent
1. **Student**: Signs in via Google. Enters Student ID, Name, Sex, DOB, Program. 
2. **Consent**: Must explicitly check a consent box before any data is saved or processed.
3. **Joining**: Student enters a class code/link provided by the instructor. The system updates their `sectionId`.

### B. Assessment & Peer Review
1. **Creation**: Instructor creates a `session` (status: `active`) for their `section`.
2. **Entry**: Students enter their own raw results. Results are saved to `assessments` with status `pending`.
3. **Offline Drafting**: If offline, results are queued in IndexedDB. Upon reconnection, a last-write-wins sync occurs. A full-width toast at the top of the viewport indicates "Pending Sync" or "Synced".
4. **Peer Flagging**: Students can view their section's results. They can flag a record, which updates the `assessments` status to `flagged` and adds an audit entry.
5. **Approval**: Instructor reviews `pending` and `flagged` assessments. They can approve them (status: `approved`) or correct them (status: `approved`, with an audit entry noting the correction). Only the original instructor can perform corrections.
6. **Completion**: Instructor marks the `session` as `complete`. It can be reopened to `active` if needed.

### C. Exemptions & Scoring Engine Integration
- If a student cannot perform a test, the instructor sets the `assessments` status to `exempt` and provides an `exemptionReason`.
- **Engine Rule**: The scoring engine must be updated to treat `status: "exempt"` as a valid, non-missing state that is **excluded from the denominator** when calculating the overall average, preventing artificial grade inflation or deflation.

### D. Data Retention & Deletion
- **Retention**: Data is retained for 5 years.
- **Deletion**: Students cannot delete data via the app. They must file a formal request. Admins will manually purge the `users` document and cascade-delete associated `assessments`.

---

## 3. Access Matrix (Firestore Security Rules Foundation)

| Collection | Student Access | Instructor Access | Admin (You) |
| :--- | :--- | :--- | :--- |
| **`users`** | Read own profile. Read peers in same `sectionId` (limited fields, no sensitive PII if separated, but per decision, section peers can see results). Cannot update `sex` or `role`. | Read all users in their `sectionId`. Cannot modify other users' profiles. | Full Read/Write. |
| **`sections`** | Read own section. | Read/Write own sections. Can generate join codes. | Full Read/Write. |
| **`sessions`** | Read sessions where `sectionId` matches their own. | Read/Write sessions where `instructorId` matches their own UID. | Full Read/Write. |
| **`assessments`** | Read own assessments. Read peers' assessments in same `sectionId` (for flagging). Create/Update own assessments (only if `status` is `pending`). | Read all assessments in their sections. Update `status` to `approved`, `flagged`, or `exempt`. **Correction rule**: Can only update if `auditTrail` shows they are the `instructorId` of the session. | Full Read/Write. |

---

## 4. Export Specifications
- **Formats**: Excel (.xlsx), CSV (.csv), and preformatted PDF (single student).
- **Scope**: 
  - Instructors can export all `assessments` and `users` data for their `sectionId`.
  - Students can export only their own `assessments` and profile data.
- **Content**: Exports include raw inputs, computed classifications/points, and necessary PII (Name, Student ID, Sex, DOB).
- **Constraint**: No bulk export across multiple sections or the entire university.

---

## 5. Open Technical Notes for Phase 7
1. **Scoring Engine Update**: The `scoreAssessment` function in `src/lib/scoring/assessment.ts` needs a minor tweak to filter out `status === 'exempt'` from the denominator calculation, treating it similarly to unadministered optional tests, but with an explicit audit trail.
2. **Offline Queue**: We will need a lightweight IndexedDB wrapper (e.g., `idb` or `localforage`) to store `assessments` drafts with a `synced: boolean` flag.
3. **UI Toast**: A global Svelte 5 store or context will manage the full-width sync status toast.