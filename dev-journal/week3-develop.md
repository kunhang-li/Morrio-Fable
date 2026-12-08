# Week 3 Development Journal — Morrio Fable

## 1. Weekly Objective

This week focused on onboarding UX research, frontend component scaffolding, and progress persistence API design.

The primary product goal was to improve week-one retention by helping new users successfully save their first story.

The technical acceptance criteria included smooth transitions, no additional network requests for progress display, and deriving progress from existing React hook state.

## 2. Task 1 — Research and Requirements

I reviewed the existing onboarding prompts in `server/db/seed.js` and discussed the onboarding funnel with Priya.

### Research Findings

| Step | Prompt | Drop-off Rate |
|---|---|---|
| 1 | What is your earliest memory? | 8% |
| 2 | Describe a moment that changed you. | 11% |
| 3 | Who has influenced you most? | 19% |
| 4 | What does home mean to you? | 61% |

Additional findings:

- Average time before Step 4 abandonment: 4.2 minutes.
- 73% of Step 4 drop-offs never typed.
- 27% typed and then deleted their responses.

### Design Hypotheses

**Step 3:** The word "most" may create decision pressure by requiring users to select one influential person.

**Step 4:** The open-ended writing prompt may create uncertainty about response length and expectations.

Both explanations remain unverified hypotheses.

### Requirements Document

File: `docs/week3-onboarding-requirements.md`

The document covers product goals, user pain points, competitor UX patterns, technical constraints, and proposed onboarding changes.

## 3. Task 2 — Frontend Scaffolding

### OnboardingFlow.jsx

The existing component coordinates prompt loading, progression, and rendering.

I integrated the progress and guidance components while preserving the existing prompt sequence.

### OnboardingProgress.jsx

This component receives:

- `currentStep`
- `totalSteps`
- `progressPercent`

The percentage is derived from the existing `useStoryProgress` hook.

The progress bar uses a CSS width transition to support smooth visual updates without additional progress-state requests.

### OnboardingGuidance.jsx

This component displays an expectation-setting message above Step 4.

The guidance encourages users to begin with a short response rather than worrying about writing a complete story.

The guidance remains separate from `PromptCard.jsx` to preserve clear component responsibilities.

### API Contract

The progress persistence design was documented in the Week 3 onboarding API Markdown file.

Proposed endpoints:

- `GET /api/onboarding/progress`
- `PATCH /api/onboarding/progress`

The proposed endpoints support future cross-session persistence and are not currently implemented backend routes.

## 4. Problem — SQLite Database Initialization

### Symptoms

When starting the application, the frontend displayed:

```text
No prompts available.
```

The initial Jest API run reported:

```text
Test Suites: 1 failed
Tests: 10 failed, 4 passed
```

Several requests returned HTTP 500 errors.

### Investigation

I inspected:

- `server/db/database.js`
- `server/db/schema.sql`
- `server/db/seed.js`
- `tests/api.test.js`

I queried the SQLite metadata:

```sql
SELECT name FROM sqlite_master;
```

The result was initially an empty array.

This confirmed that the database did not contain the expected schema.

### Root Cause

The `getDb()` function opened the SQLite database, but did not execute the schema.

Schema creation was performed by the separate `initDb()` function.

The new local database had not been initialized.

### Solution — Initialize Schema

I called the existing initialization function:

```javascript
const { initDb } = require('./server/db/database');

const db = initDb();
db.close();
```

This created the required database tables and applied the `draft_content` migration when necessary.

### Follow-up Problem — Missing Seed Data

After schema initialization, the database tables existed but were empty.

The frontend continued to display "No prompts available."

The Jest test results improved to:

```text
Tests: 7 failed, 7 passed
```

The remaining failures were largely caused by missing prompts and the absence of the test user referenced by API tests.

### Solution — Add Local Development Data

I added the four onboarding prompts and the required local test user.

I avoided running the destructive cleanup portion of `seed.js`, which deletes existing records before inserting demo data.

After adding the required data, the onboarding prompts loaded successfully and the API tests passed.

### Lessons Learned

- Database connection and schema initialization are separate responsibilities.
- Schema creation and seed-data insertion are also separate operations.
- Foreign key constraints can cause API failures when referenced records do not exist.
- Tests should ideally use an isolated, automatically initialized database.

## 5. Task 3 — Design Decision Documentation

I created:

`docs/week3-design-decisions.md`

The document records the following decisions:

1. Use inline guidance above Step 4 instead of adding a separate screen.
2. Keep onboarding guidance outside `PromptCard.jsx`.
3. Derive visible progress from `useStoryProgress`.
4. Separate progress display from future server-side persistence.
5. Preserve the existing onboarding sequence during scaffolding.

The document also identifies open questions requiring review from Lena and Omar.

## 6. Git Workflow and Code Review

The frontend scaffolding and API documentation were submitted through:

**Commit:** `82566be` — Scaffold onboarding flow and document progress API

**PR #3:** Merged into `main`.

The subsequent documentation work was recorded in separate commits:

**Commit:** `4e3b0ac` — Document Week 3 onboarding design decisions and open questions

**Commit:** `e48cb62` — Add Week 3 onboarding UX research and requirements doc

**Branch:** `week3-documentation-review`

### Review Feedback

The reviewer recognized the component architecture, local progress-state approach, and database debugging work.

However, the feedback also identified missing or insufficiently visible documentation.

I addressed this by adding the requirements document and design decision log in separate commits, improving traceability and reviewability.

### Carry-over Work from Week 2

Some Week 2 fixes and documentation refinements appeared in the Week 3 commit history.

These changes were carry-over maintenance work rather than part of the new Week 3 onboarding feature scope.

In future weeks, I should distinguish carry-over commits from new weekly deliverables more explicitly.

## 7. Testing Summary

The project was validated through the existing Jest API suite and local browser testing.

After correcting the database setup, the API tests passed.

The relevant validation covered:

- Onboarding prompt retrieval.
- User retrieval.
- Story creation.
- Story validation.
- Authentication requirements.
- Draft persistence.

The frontend was also inspected locally to check prompt rendering, progress display, and inline guidance.

The Jest API suite does not independently prove that all new React components are covered by automated frontend tests.

## 8. Improvements for Future Work

- Automate isolated test database initialization.
- Add frontend component tests for guidance placement and progress updates.
- Document design decisions as they occur.
- Use separate commits for independently reviewable deliverables.
- Record actual PR references in weekly submissions.
- Continue validating user experience assumptions against retention and completion metrics.

## 9. Weekly Summary

Week 3 combined UX research, React architecture, backend debugging, and documentation.

The main technical accomplishment was organizing onboarding functionality into maintainable components while preserving local progress-state behavior.

The main debugging accomplishment was identifying and resolving missing SQLite schema and development data.

The main process improvement was making the requirements, API design, and architectural decisions more traceable for code review.