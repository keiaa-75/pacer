# Firestore Security Rules Documentation

This document describes the Firestore security rules for the Pacer application. The actual rules are in `firestore.rules` at the project root. This document explains the data model, access patterns, and design decisions.

## Data Model

### `users` collection

Stores user profiles, roles, and consent status.

**Document ID**: Firebase Auth UID

**Fields**:
- `role`: `"student"` | `"instructor"` (required; immutable after creation except by admin)
- `studentId`: string (required for students; immutable)
- `name`: string (required; 1–100 chars)
- `sex`: `"male"` | `"female"` (required; immutable after creation except by admin)
- `dob`: timestamp (required)
- `program`: string (required; 1–100 chars)
- `sectionId`: string (required for students; set via invite code only)
- `consentGiven`: boolean (required; must be true; cannot be reverted)
- `createdAt`: timestamp (required; immutable)
- `updatedAt`: timestamp (required)

### `sections` collection

Represents a class. Persists across semesters.

**Document ID**: auto-generated

**Fields**:
- `name`: string (required; 1–100 chars)
- `program`: string (required; 1–100 chars)
- `instructorId`: string (required; immutable; must be a valid user uid with role=instructor)
- `semester`: string (required; 1–50 chars)
- `description`: string (optional; max 500 chars)
- `createdAt`: timestamp (required; immutable)

### `sessions` collection

Represents an assessment event (e.g., Day 1 Health-Related, Day 2 Skill-Related).

**Document ID**: auto-generated

**Fields**:
- `sectionId`: string (required; immutable; must reference existing section)
- `planId`: string (required; immutable; one of: `health-related`, `skill-related-cspear`, `skill-related-non-cspear`, `low-planking-observation`)
- `instructorId`: string (required; immutable; must match section's instructorId)
- `sessionType`: `"pre"` | `"post"` | `"regular"` (required; immutable)
- `linkedSessionId`: string (optional; immutable once set)
- `status`: `"draft"` | `"active"` | `"complete"` (required)
- `createdAt`: timestamp (required; immutable)
- `updatedAt`: timestamp (required)

### `assessments` collection

Stores individual test results for a student within a session.

**Document ID**: auto-generated

**Fields**:
- `sessionId`: string (required; immutable; must reference existing session)
- `studentId`: string (required; immutable; must be the user's uid)
- `testId`: string (required; immutable; one of the 14 approved test IDs: `bmi`, `step-test`, `sit-and-reach`, `back-extension`, `zipper`, `push-up`, `sit-up`, `squat`, `beep-test`, `sprint`, `t-test`, `vertical-jump`, `medicine-ball`, `low-planking`)
- `rawInput`: map (required; max 50 keys)
- `computed`: map with `{ classification: string|null, points: number|null }`
- `configVersion`: string (required; immutable; e.g., `"1.0.0"`)
- `status`: `"pending"` | `"flagged"` | `"approved"` | `"rejected"` | `"exempt"` | `"exemption_pending"`
- `exemptionReason`: string (required when status is `exempt` or `exemption_pending`; max 500 chars)
- `auditTrail`: list of maps (required; max 50 entries; append-only for non-admins)
- `createdAt`: timestamp (required; immutable)
- `updatedAt`: timestamp (required)

**Audit trail entry structure**:
- `action`: `"created"` | `"corrected"` | `"approved"` | `"flagged"` | `"rejected"` | `"exemption_requested"` | `"exemption_approved"` | `"exemption_denied"` | `"re_entered"`
- `actorId`: string (required)
- `timestamp`: timestamp (required)
- `previousValue`: map | null
- `newValue`: map | null
- `reason`: string | null

### `invites` collection

Stores invite codes for joining sections or becoming an instructor.

**Document ID**: the invite code string (e.g., `"ABC123"`)

**Fields**:
- `type`: `"student"` | `"instructor"` (required; immutable)
- `sectionId`: string|null (required for student invites; null for instructor invites)
- `createdBy`: string (required; immutable; uid of creating instructor or admin)
- `createdAt`: timestamp (required; immutable)
- `expiresAt`: timestamp|null (optional; immutable)
- `maxUses`: number|null (optional; immutable; null means unlimited)
- `currentUses`: number (required; immutable except for +1 increments)

## Access Control

### Helper Functions

The rules use several helper functions to enforce access control:

- `isAuthenticated()`: Checks if the request is authenticated
- `isAdmin()`: Checks if the user is the project admin (email: `w.keiaa.nim@gmail.com` with verified email)
- `isStudent()`: Checks if the user has role `"student"`
- `isInstructor()`: Checks if the user has role `"instructor"`
- `hasConsent()`: Checks if the user has given consent (`consentGiven == true`)
- `isSectionInstructor(sectionId)`: Checks if the requesting user is the instructor of the given section
- `getUserSectionId()`: Returns the student's section ID (null for instructors)

### Users Collection

**Read**:
- Own profile: always (if authenticated)
- Peers in same section: students can read section-mates (for flagging)
- Instructors: can read users in their sections
- Admin: full read

**Create**:
- Users can only create their own document (uid must match)
- Role must be `"student"` unless admin (prevents self-assignment of instructor)
- Consent must be given

**Update**:
- Users can update their own profile (with immutable field protection)
- Admin can update any user (for sex/role corrections per privacy policy)
- Immutable fields: `role` (except admin), `sex` (except admin), `studentId`, `createdAt`
- `consentGiven` cannot be reverted from true to false
- `sectionId` can only be set, not changed (students belong to exactly one section)

**Delete**:
- Only admin (for data deletion requests per privacy policy)

### Sections Collection

**Read**:
- Section's instructor
- Students in the section
- Admin

**Create**:
- Only instructors can create sections
- `instructorId` must match the creating user's uid
- Admin can create on behalf of others

**Update**:
- Only the section's instructor or admin

**Delete**:
- Only the section's instructor or admin

### Sessions Collection

**Read**:
- Section's instructor
- Students in the section
- Admin

**Create**:
- Only the section's instructor or admin
- `instructorId` must match the creating user's uid
- Session's `sectionId` must match an existing section the instructor owns

**Update**:
- Only the section's instructor or admin
- Immutable fields: `sectionId`, `planId`, `instructorId`, `sessionType`, `linkedSessionId`, `createdAt`
- `linkedSessionId` can be set once but not changed

**Delete**:
- Only the section's instructor or admin

### Assessments Collection

**Read**:
- Own assessments (student)
- Section-mates' assessments (for peer flagging)
- Section's instructor
- Admin
- Requires `hasConsent()`

**Create**:
- Students can create their own assessments
- Must have consent
- `studentId` must match the creating user's uid
- Session must exist and belong to the student's section
- Initial status must be `"pending"` or `"exemption_pending"`
- `auditTrail` must have exactly one entry (the `"created"` entry)

**Update**:
- Complex state-transition rules (see below)
- Immutable fields: `sessionId`, `studentId`, `testId`, `configVersion`, `createdAt`
- `auditTrail` is append-only for non-admins
- Requires `hasConsent()`

**Delete**:
- Only admin (for data deletion requests)

#### Assessment Status Transitions

The rules enforce specific state transitions for assessments:

- `pending` → `approved` (instructor only)
- `pending` → `rejected` (instructor only)
- `pending` → `flagged` (any student in section, including owner)
- `pending` → `exemption_pending` (owner only)
- `flagged` → `approved` (instructor only)
- `flagged` → `rejected` (instructor only)
- `rejected` → `pending` (owner re-enters)
- `exemption_pending` → `exempt` (instructor approves)
- `exemption_pending` → `pending` (instructor denies)
- `exempt` is terminal

Admin can perform any transition.

### Invites Collection

**Read**:
- Any authenticated user can read to validate an invite code (necessary for the join flow)

**Create**:
- Instructors can create student invites for sections they own
- Instructors or admin can create instructor invites
- Admin can create any invite
- `currentUses` must be 0 on create

**Update**:
- Only to increment `currentUses` by exactly 1
- All other fields must be unchanged
- Must still be a valid invite (not expired, not at max uses)

**Delete**:
- Only the creator or admin

## Design Decisions

### No Self-Assignment of Instructor Role

Users cannot self-assign the instructor role. The only way to become an instructor is via an instructor invite code, which is handled by client-side logic that updates the role after validating the invite. On initial user creation, role must be `"student"` or the user must be the admin bootstrapping the first instructor.

### Admin Bootstrap

The admin is identified by email (`w.keiaa.nim@gmail.com`) with verified email. The admin can override any rule and perform administrative tasks like correcting user data or deleting records.

### Consent Enforcement

`hasConsent()` is required for reading/writing assessments. `consentGiven` cannot be reverted from true to false. This ensures compliance with data privacy requirements.

### Section-Scoped Access

Students can only read assessments where `sectionId` matches their own. This prevents cross-section data leakage.

### Instructor Ownership

`isSectionInstructor()` checks that `instructorId` matches the requesting user's uid. This ensures instructors can only manage their own sections.

### Immutable Fields

Many fields are immutable after creation to prevent data corruption:
- `createdAt`, `configVersion`, `sessionId`, `testId`, `studentId`, `sex`, `role`, `studentId`, etc.

### Audit Trail Integrity

The audit trail is append-only for non-admins. New trail must be at least as long as old, and existing entries are preserved. This ensures a complete history of all changes.

### Invite Validation

Invites can be read by any authenticated user (for the join flow). `currentUses` can only increment by exactly 1. Expired or maxed invites cannot be redeemed.

### Size Limits / DoS Protection

String fields are capped (name 100, description 500, exemptionReason 500). Maps are capped at 50 keys. Audit trail is capped at 50 entries. This prevents resource exhaustion attacks.

### Default Deny

The catch-all `match /{document=**}` denies everything not explicitly allowed. This ensures no unintended access.

## Deferred Hardening

The following items are deferred for future hardening passes:

1. **`arraysEqualPrefix` is a stub**: Firestore rules don't have a clean way to iterate arrays, so the "existing audit entries must be preserved" check is currently permissive. A future pass can tighten this with position-by-position checks or by moving flagging to a separate `flags` subcollection.

2. **Cross-collection referential integrity**: We check `sectionExists()` and `sessionExists()` on create, but we don't verify that a `linkedSessionId` references a valid session, or that a `sectionId` in an invite references a valid section. These can be added in a hardening pass.

3. **`updatedAt` monotonicity**: We don't enforce that `updatedAt > oldData.updatedAt`. A future pass can add this.

4. **Rate limiting**: Firestore rules can't rate-limit. Consider Firebase App Check or Cloud Functions for abuse prevention in production.

5. **Emulator testing**: These rules should be tested against the Firestore emulator with scripted attack scenarios before production deployment.

## Testing

Before deploying to production, test these rules against the Firestore emulator with attack scenarios:

1. **Public list exploit**: Can a user run a collection query without authentication and retrieve documents that should be private?
2. **Unauthorized read/write**: Can a user `get`, `create`, `update`, or `delete` a document they don't own or have permissions for?
3. **Update bypass**: Can a user `create` a valid document and then `update` it with invalid fields?
4. **Ownership hijacking**: Can a user create or update a document to change its `studentId` or `instructorId`?
5. **Immutable field modification**: Can a user change a `createdAt` or other immutable field?
6. **Data corruption**: Can a user write a `number` to a field that should be a `string`?
7. **Validation bypass**: Can a user `create` a valid document and then `update` it into an invalid state?
8. **Resource exhaustion**: Can a user write an enormous string or array?
9. **Required field omission**: Can a user `create` or `update` a document while omitting required fields?
10. **Privilege escalation**: Can a user assign themselves the instructor role?
11. **Schema pollution**: Can a user add arbitrary, undefined fields?
12. **Invalid state transition**: Can a user transition an assessment from `exempt` back to `pending`?
13. **Counter/action replay**: Can a user increment `currentUses` by more than 1?
14. **Query mismatch**: Do the rules allow the queries the app performs?

## References

- [docs/data-model.md](./data-model.md) — Logical data model and workflows
- [docs/privacy-policy.md](./privacy-policy.md) — Privacy policy and data retention
- [docs/terms-of-use.md](./terms-of-use.md) — Terms of use and MIT license
- [Firestore Security Rules Documentation](https://firebase.google.com/docs/firestore/security/rules-structure)