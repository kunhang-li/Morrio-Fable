## Confirmed Requirements — Omar Review

Omar has approved both proposed onboarding progress persistence endpoints for Week 4:

- `GET /api/onboarding/progress`
- `PATCH /api/onboarding/progress`

No retention-related implementation blockers were identified.

### New Critical Acceptance Criterion — Step 4 Resume

A returning user who abandons onboarding at Step 4 must resume exactly where they left off.

**Priority:** P0 — Critical

### Implementation Requirements

1. Persist the authenticated user's current onboarding step and completed steps.
2. Restore saved onboarding progress when the user returns.
3. Ensure the user resumes at Step 4 if Steps 1–3 were previously completed.
4. Keep the visible progress indicator derived from the existing `useStoryProgress` hook.
5. Avoid additional network requests for progress-bar rendering.
6. Prevent duplicate completion records or incorrect progression after restoration.
7. Confirm whether unsaved Step 4 response text must also be restored.

### Required Validation

**Test Case: Returning User Resumes at Step 4**

1. Start onboarding as an authenticated user.
2. Complete Steps 1, 2, and 3.
3. Reach Step 4.
4. Leave or refresh the application before completing Step 4.
5. Return using the same user account.
6. Verify that Step 4 is displayed instead of Step 1.
7. Verify that Steps 1–3 remain completed.
8. Verify that progress is consistent with the restored state.

**Expected Result:** The returning user resumes at Step 4 with previously completed progress preserved.

### Open Clarification

Whether partially written, unsaved Step 4 response text must also be restored remains pending Omar's confirmation.

### Approval Status

- Progress GET endpoint: Approved by Omar.
- Progress PATCH endpoint: Approved by Omar.
- Step 4 resume behavior: Required by Omar.
- Partial response restoration: Clarification pending.