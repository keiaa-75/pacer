# Pacer SvelteKit Route Map

This document defines the file-based routing structure for the Pacer application. It is aligned with the user flow diagram (`user-flow.mmd`), the data model (`data-model.md`), and the access matrix (`firestore-rules.md`).

## Routing Strategy

### Layout Groups

We use SvelteKit's layout groups (parenthesized directory names) to enforce role-based access at the layout level, not in individual pages. Each group has a `+layout.ts` that checks the user's role and redirects unauthorized users.

| Layout Group | Purpose | Access |
| :--- | :--- | :--- |
| `(auth)` | Unauthenticated / first-run users | Public (no auth required) |
| `(student)` | Authenticated students | `role === 'student'` |
| `(instructor)` | Authenticated instructors | `role === 'instructor'` |
| `(shared)` | Routes accessible by both roles | Authenticated (any role) |

### Role Enforcement

Each role-specific layout group has a `+layout.ts` that:
1. Checks if the user is authenticated
2. Reads the user's `role` from the `users` collection
3. Redirects to `/login` if unauthenticated
4. Redirects to `/onboarding` if the user hasn't completed profile + consent
5. Redirects to the appropriate dashboard if the role doesn't match the layout group

### Navigation

- **Student**: Bottom navigation bar (mobile-first), with tabs for Dashboard, Sessions, Results, Section, Alerts
- **Instructor**: Sidebar navigation (desktop) / drawer (mobile), with sections for Dashboard, Sections, Alerts, Profile

---

## Complete Route Tree

```
src/routes/
├── +layout.svelte                      # Root: auth state listener, global toast for sync status
├── +layout.ts                          # Load user profile, redirect based on auth state
├── +page.svelte                        # Landing: redirect based on auth/role/onboarding state
│
├── (auth)/                             # Unauthenticated / first-run
│   ├── +layout.svelte                  # Minimal chrome, no nav
│   ├── +layout.ts                      # Redirect if already authenticated + onboarded
│   ├── login/
│   │   └── +page.svelte                # Google sign-in button
│   ├── onboarding/
│   │   ├── +page.svelte                # Profile completion + consent checkbox
│   │   └── join/
│   │       └── +page.svelte            # Enter invite code (student or instructor)
│   └── privacy/
│       └── +page.svelte                # Privacy policy (linked from consent)
│
├── (student)/                          # Authenticated students
│   ├── +layout.svelte                  # Student nav: bottom bar (mobile-first)
│   ├── +layout.ts                      # Enforce student role
│   ├── dashboard/
│   │   └── +page.svelte                # Current session, recent results, alerts preview
│   ├── sessions/
│   │   ├── +page.svelte                # List of active sessions
│   │   └── [sessionId]/
│   │       ├── +page.svelte            # Session overview: activity list with statuses
│   │       ├── entry/
│   │       │   └── [testId]/
│   │       │       └── +page.svelte    # Test-specific input form (BMI, Step Test, etc.)
│   │       └── exemption/
│   │           └── [testId]/
│   │               └── +page.svelte    # Exemption request form
│   ├── results/
│   │   ├── +page.svelte                # History of results (all sessions)
│   │   ├── [assessmentId]/
│   │   │   ├── +page.svelte            # Single result detail (raw + computed + audit trail)
│   │   │   └── pdf/
│   │   │       └── +page.svelte        # Client-side PDF generation (jsPDF)
│   │   └── compare/
│   │       └── +page.svelte            # Pre/post comparison view
│   ├── section/
│   │   ├── +page.svelte                # Section-mates list
│   │   └── [studentId]/
│   │       ├── +page.svelte            # Section-mate's results (for peer flagging)
│   │       └── [assessmentId]/
│   │           └── +page.svelte        # Flag action on specific result
│   ├── alerts/
│   │   ├── +page.svelte                # Notifications list
│   │   └── [notificationId]/
│   │       └── +page.svelte            # Notification detail
│   └── profile/
│       └── +page.svelte                # View own profile
│
├── (instructor)/                       # Authenticated instructors
│   ├── +layout.svelte                  # Instructor nav: sidebar (desktop) / drawer (mobile)
│   ├── +layout.ts                      # Enforce instructor role
│   ├── dashboard/
│   │   └── +page.svelte                # Sections overview, pending reviews count
│   ├── sections/
│   │   ├── +page.svelte                # List of sections they teach
│   │   ├── new/
│   │   │   └── +page.svelte            # Create new section
│   │   └── [sectionId]/
│   │       ├── +page.svelte            # Section dashboard: roster, sessions, stats
│   │       ├── roster/
│   │       │   └── +page.svelte        # Student roster for section
│   │       ├── sessions/
│   │       │   ├── new/
│   │       │   │   └── +page.svelte    # Create new session (plan selection, pre/post link)
│   │       │   └── [sessionId]/
│   │       │       ├── +page.svelte    # Session overview
│   │       │       ├── review/
│   │       │       │   ├── +page.svelte  # Review queue (pending + flagged)
│   │       │       │   └── [assessmentId]/
│   │       │       │       └── +page.svelte  # Review single result (approve/reject)
│   │       │       ├── exemptions/
│   │       │       │   ├── +page.svelte  # Exemption requests list
│   │       │       │   └── [assessmentId]/
│   │       │       │       └── +page.svelte  # Approve/deny exemption
│   │       │       └── complete/
│   │       │           └── +page.svelte  # Mark session complete (with confirmation)
│   │       ├── invites/
│   │       │   └── +page.svelte        # Generate/manage student invite codes
│   │       └── export/
│   │           └── +page.svelte        # Excel/CSV export for section (SheetJS)
│   ├── alerts/
│   │   ├── +page.svelte                # Notifications list
│   │   └── [notificationId]/
│   │       └── +page.svelte            # Notification detail
│   └── profile/
│       └── +page.svelte                # View own profile
│
└── exports/                            # Shared export routes (access controlled by Firestore)
    └── [assessmentId]/
        └── pdf/
            └── +page.svelte            # Client-side PDF generation (instructor view)
```

---

## Route Details

### Auth & Onboarding

| Route | Purpose | Data Dependencies |
| :--- | :--- | :--- |
| `/login` | Google sign-in | Firebase Auth |
| `/onboarding` | Profile completion + consent | `users` collection (create) |
| `/onboarding/join` | Enter invite code | `invites` collection (read + update) |
| `/privacy` | Privacy policy | Static content |

**Flow:**
1. User signs in with Google
2. If first sign-in → redirect to `/onboarding`
3. User completes profile + consent
4. Redirect to `/onboarding/join`
5. User enters invite code (student or instructor)
6. Redirect to appropriate dashboard

### Student Routes

| Route | Purpose | Data Dependencies |
| :--- | :--- | :--- |
| `/dashboard` | Current session, recent results, alerts preview | `sessions`, `assessments`, `notifications` |
| `/sessions` | List of active sessions | `sessions` (where `sectionId` matches user's section) |
| `/sessions/[sessionId]` | Session overview: activity list with statuses | `sessions`, `assessments` |
| `/sessions/[sessionId]/entry/[testId]` | Test-specific input form | `assessments` (create/update), scoring engine |
| `/sessions/[sessionId]/exemption/[testId]` | Exemption request form | `assessments` (update status to `exemption_pending`) |
| `/results` | History of results | `assessments` (where `studentId` matches user) |
| `/results/[assessmentId]` | Single result detail | `assessments`, `sessions`, `users` |
| `/results/[assessmentId]/pdf` | Client-side PDF generation | `assessments`, `sessions`, `users` |
| `/results/compare` | Pre/post comparison view | `assessments` (linked sessions) |
| `/section` | Section-mates list | `users` (where `sectionId` matches user's section) |
| `/section/[studentId]` | Section-mate's results (for flagging) | `assessments` (where `studentId` matches) |
| `/section/[studentId]/[assessmentId]` | Flag action on specific result | `assessments` (update status to `flagged`) |
| `/alerts` | Notifications list | `notifications` (where `recipientId` matches user) |
| `/alerts/[notificationId]` | Notification detail | `notifications` |
| `/profile` | View own profile | `users` (where `uid` matches user) |

**Flow:**
1. Student opens active session from `/sessions`
2. Enters results for each activity via `/sessions/[sessionId]/entry/[testId]`
3. Results are saved with `status: 'pending'`
4. Student can view results in `/results`
5. Student can view section-mates' results in `/section/[studentId]` and flag if needed
6. Student receives notifications in `/alerts` when results are approved/rejected

### Instructor Routes

| Route | Purpose | Data Dependencies |
| :--- | :--- | :--- |
| `/dashboard` | Sections overview, pending reviews count | `sections`, `assessments` (where `status === 'pending'`) |
| `/sections` | List of sections they teach | `sections` (where `instructorId` matches user) |
| `/sections/new` | Create new section | `sections` (create) |
| `/sections/[sectionId]` | Section dashboard: roster, sessions, stats | `sections`, `users`, `sessions`, `assessments` |
| `/sections/[sectionId]/roster` | Student roster for section | `users` (where `sectionId` matches) |
| `/sections/[sectionId]/sessions/new` | Create new session | `sessions` (create) |
| `/sections/[sectionId]/sessions/[sessionId]` | Session overview | `sessions`, `assessments` |
| `/sections/[sectionId]/sessions/[sessionId]/review` | Review queue (pending + flagged) | `assessments` (where `sessionId` matches and `status in ['pending', 'flagged']`) |
| `/sections/[sectionId]/sessions/[sessionId]/review/[assessmentId]` | Review single result | `assessments` (update status to `approved` or `rejected`) |
| `/sections/[sectionId]/sessions/[sessionId]/exemptions` | Exemption requests list | `assessments` (where `status === 'exemption_pending'`) |
| `/sections/[sectionId]/sessions/[sessionId]/exemptions/[assessmentId]` | Approve/deny exemption | `assessments` (update status to `exempt` or `pending`) |
| `/sections/[sectionId]/sessions/[sessionId]/complete` | Mark session complete | `sessions` (update status to `complete`) |
| `/sections/[sectionId]/invites` | Generate/manage student invite codes | `invites` (create, read, delete) |
| `/sections/[sectionId]/export` | Excel/CSV export for section | `users`, `assessments` (where `sectionId` matches) |
| `/alerts` | Notifications list | `notifications` (where `recipientId` matches user) |
| `/profile` | View own profile | `users` (where `uid` matches user) |

**Flow:**
1. Instructor creates a session via `/sections/[sectionId]/sessions/new`
2. Students enter results
3. Instructor reviews pending/flagged results via `/sections/[sectionId]/sessions/[sessionId]/review`
4. Instructor approves or rejects each result
5. Instructor reviews exemption requests via `/sections/[sectionId]/sessions/[sessionId]/exemptions`
6. Instructor marks session complete via `/sections/[sectionId]/sessions/[sessionId]/complete`
7. Instructor can export section data via `/sections/[sectionId]/export`

### Shared Routes

| Route | Purpose | Data Dependencies |
| :--- | :--- | :--- |
| `/exports/[assessmentId]/pdf` | Client-side PDF generation (instructor view) | `assessments`, `sessions`, `users` |

**Access control:** Firestore rules ensure that students can only export their own results, and instructors can only export results from their sections.

---

## Implementation Notes

### Client-Side Scoring

All scoring happens client-side using the scoring engine (`src/lib/scoring/`). When a student enters results:
1. The input form validates the raw values
2. The scoring engine computes classification and points
3. The result is saved to Firestore with `status: 'pending'`
4. The UI displays the computed result

### Offline Support

The offline queue (`src/lib/offline/`) stores draft results in IndexedDB. When the user is offline:
1. Results are saved to IndexedDB with `synced: false`
2. A full-width toast at the top of the viewport indicates "Pending Sync"
3. When the user reconnects, the queue syncs to Firestore
4. The toast updates to "Synced"

### PDF Export

PDF export uses jsPDF (client-side). The route `/results/[assessmentId]/pdf` or `/exports/[assessmentId]/pdf` renders a printable view and triggers the PDF download.

### Excel/CSV Export

Excel/CSV export uses SheetJS (client-side). The route `/sections/[sectionId]/export` generates the file and triggers the download.

### Notifications

Notifications are stored in a `notifications` collection (not yet defined in the data model, but implied by the user flow). Each notification has:
- `recipientId`: The user who receives the notification
- `type`: `result_approved`, `result_rejected`, `exemption_approved`, `exemption_denied`, `result_flagged`
- `message`: Human-readable message
- `timestamp`: When the notification was created
- `read`: Boolean indicating if the notification has been read

### Future Enhancements

- **Pre/post comparison**: The `/results/compare` route will link pre-test and post-test sessions using the `linkedSessionId` field on sessions.
- **Semester history**: Future iterations may add a `/history` route to view results across semesters.
- **Instructor invites**: The `/onboarding/join` route handles both student and instructor invite codes. The code's `type` field determines the role assignment.

---

## Related Documentation

- **[user-flow.mmd](./user-flow.mmd)** — User flow diagram
- **[data-model.md](./data-model.md)** — Firestore collection structure
- **[firestore-rules.md](./firestore-rules.md)** — Access matrix and security rules
- **[overview.md](./overview.md)** — Project overview and technical stack