# Week 4 — Onboarding Feature Documentation

## 1. Feature Overview

The onboarding feature guides new users through four writing prompts and saves their progress.

The implementation supports:

- Four-step onboarding progression.
- Story creation and basic input validation.
- Persistent onboarding progress using SQLite.
- Progress restoration when users return.
- Step 4 resume behavior.
- A progress indicator and inline guidance.
- Frontend and backend error handling.

The implementation was submitted through PR #5, with additional automated tests in PR #6.

## 2. Frontend Component Structure

| File | Responsibility |
|---|---|
| `OnboardingFlow.jsx` | Coordinates onboarding steps, loads prompts, and communicates with the progress API. |
| `PromptCard.jsx` | Displays writing prompts, validates responses, and submits stories. |
| `OnboardingProgress.jsx` | Displays the current onboarding progress. |
| `OnboardingGuidance.jsx` | Provides additional guidance during Step 4. |
| `useStoryProgress.js` | Manages current step, completed steps, and progress percentage. |

### Component Flow

1. `OnboardingFlow` loads the available prompts.
2. The frontend requests the user's saved onboarding progress.
3. `useStoryProgress` restores the saved step and completed-step state.
4. `PromptCard` displays the current writing prompt.
5. After a successful story submission, the application updates persistent progress.
6. The progress indicator reflects the updated hook state.

## 3. Backend API Endpoints

### GET /api/onboarding/progress

**Purpose:** Retrieve the current user's saved onboarding progress.

**Request header:**

`x-user-id: 1`

**Example response:**

```json
{
  "current_step": 3,
  "completed_steps": [0, 1, 2],
  "updated_at": "2026-12-09 09:00:00"
}
```

If the user has no saved progress, the endpoint returns the initial onboarding state.

### PATCH /api/onboarding/progress

**Purpose:** Update the current user's onboarding progress.

**Request header:**

`x-user-id: 1`

**Example request:**

```json
{
  "current_step": 3,
  "completed_steps": [0, 1, 2]
}
```

**Expected success response:** HTTP 200 with the saved progress.

### API Validation

The PATCH endpoint validates:

- `current_step` is an integer between 0 and 4.
- `completed_steps` is an array.
- Completed steps follow sequential zero-based indices.
- The completed-step count matches the current step.
- Outdated updates cannot overwrite newer progress.

Invalid payloads return HTTP 400. Outdated updates return HTTP 409.

Both endpoints use the application's existing user-identification mechanism to associate progress with a user. The development implementation uses the `x-user-id` header; this should not be treated as production-grade authentication without additional verification.

## 4. Database Structure

Onboarding progress is stored in SQLite.

**Table:** `onboarding_progress`

| Column | Purpose |
|---|---|
| `user_id` | Identifies the user who owns the progress record. |
| `current_step` | Stores the current zero-based onboarding step. |
| `completed_steps` | Stores completed steps as a JSON array. |
| `updated_at` | Records the last progress update. |

Each user has one progress record.

The database schema is maintained in `server/db/schema.sql`.

## 5. Frontend Validation

The frontend performs the following checks:

1. Rejects empty or whitespace-only story responses.
2. Prevents repeated submissions while saving.
3. Limits generated story titles to 60 characters.
4. Checks API response status before advancing.
5. Validates restored progress before updating React state.
6. Waits for progress persistence before updating the local step.

The progress indicator is calculated from React hook state instead of requiring additional requests for every visual update.

## 6. Step 4 Resume Behavior

Step 4 resume is a critical acceptance criterion approved by Omar.

For a user who completed Steps 1–3:

```json
{
  "current_step": 3,
  "completed_steps": [0, 1, 2]
}
```

When the user returns:

1. The frontend fetches saved onboarding progress.
2. The backend returns the saved step.
3. The React hook restores the previous state.
4. The user resumes at Step 4.
5. The progress indicator reflects the restored state.

This avoids restarting onboarding from Step 1.

## 7. Environment Configuration

The backend uses `dotenv` to load environment configuration.

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Express backend listening port | `4000` |
| `DB_PATH` | SQLite database file location | `./server/db/fable.sqlite` |

The frontend uses relative API paths such as `/api/onboarding/progress`.

No additional environment variables were introduced specifically for onboarding progress in the implementation discussed here.

## 8. Testing

Automated API tests are maintained in:

`tests/api.test.js`

The tests cover:

- Retrieving initial onboarding progress.
- Saving progress through PATCH.
- Retrieving previously saved progress.
- Invalid step indices and completed-step arrays.
- Outdated progress updates.
- Missing authentication.

Run the test suite:

```powershell
npm.cmd test
```

The Step 4 resume behavior was also manually tested by completing Steps 1–3, refreshing at Step 4, and verifying that the current step and previously completed steps were preserved.

## 9. Known Limitations and Future Improvements

- Clarify whether unsaved Step 4 text must be restored.
- Improve handling when a story is saved but the progress update fails.
- Ensure that retries do not create duplicate stories.
- Verify the completed-state behavior after the final prompt.
- Add browser-level automated tests for the full frontend resume experience.
- Strengthen authentication for production environments if needed.

## 10. Related Pull Requests

**PR #5 — Onboarding Implementation**

https://github.com/kunhang-li/Morrio-Fable/pull/5

**PR #6 — Automated Onboarding Tests**

https://github.com/kunhang-li/Morrio-Fable/pull/6

These PRs contain the implementation and test changes for the Week 4 onboarding feature.