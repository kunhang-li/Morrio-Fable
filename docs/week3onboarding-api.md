# Week 3 — Onboarding Progress Persistence API Contract

## 1. Purpose

This document proposes API endpoints for persisting onboarding progress across sessions.

The frontend must continue to calculate visible progress locally using the existing `useStoryProgress` hook.

Persistence requests must not be required for rendering the progress indicator.

**Status:** Proposed API design; endpoints are not yet implemented.

## 2. Existing API

### GET /api/prompts

Returns the ordered list of onboarding prompts.

**Existing response:**

```json
[
  {
    "id": 1,
    "text": "What is your earliest memory?",
    "order_index": 1
  }
]
```

This existing endpoint will continue to provide onboarding content.

## 3. Proposed Progress Persistence API

### GET /api/onboarding/progress

Retrieves the authenticated user's previously saved onboarding progress.

**Authentication:** Required.

**Successful response — HTTP 200:**

```json
{
  "current_step": 2,
  "completed_steps": [0, 1],
  "updated_at": "2026-12-02T10:00:00Z"
}
```

Steps use zero-based indices.

### PATCH /api/onboarding/progress

Persists progress when the user successfully completes an onboarding step.

**Authentication:** Required.

**Request:**

```json
{
  "current_step": 2,
  "completed_steps": [0, 1]
}
```

**Successful response — HTTP 200:**

```json
{
  "current_step": 2,
  "completed_steps": [0, 1],
  "updated_at": "2026-12-02T10:00:00Z"
}
```

**Potential error responses:**

- 400 — Invalid progress data.
- 401 — Unauthenticated request.
- 500 — Persistence failure.

The server must validate that submitted progress is within the supported onboarding sequence.

## 4. Frontend State Management

The frontend uses the existing `useStoryProgress` hook to manage:

- `currentStep`
- `completed`
- `advance()`
- `reset()`
- `progressPercent`

Visible progress is calculated directly from local hook state.

No additional network requests are needed to update the progress bar.

## 5. Persistence Behavior

Proposed behavior:

1. Load onboarding prompts using the existing `/api/prompts` endpoint.
2. Restore saved progress during onboarding initialization, where permitted.
3. Update local hook state immediately after a step is successfully saved.
4. Persist the completed step asynchronously.
5. Continue displaying progress from local hook state.

The design must define how failed persistence attempts are reported or retried without producing incorrect completion state.

## 6. Design Constraints

The implementation must satisfy Lena's acceptance criteria:

- No additional network requests for progress-state rendering.
- Smooth onboarding transitions.
- Progress derived from existing hook state.

The proposed GET request for cross-session restoration is separate from progress-bar rendering and requires confirmation that it fits the approved network-request constraints.

## 7. Open Design Decisions

- Confirm whether progress restoration requires a new GET endpoint or can reuse an existing session response.
- Confirm whether progress should be persisted after each successfully saved response.
- Define handling for retries, duplicate updates, and out-of-order requests.
- Confirm whether completed-step records or a single current-step value should be stored.

These decisions must be reviewed before backend implementation.