# Week 4 — Task 1: Onboarding Implementation Planning

## 1. Confirmed Requirements — Omar Review

Omar approved both proposed onboarding progress persistence endpoints:

- `GET /api/onboarding/progress`
- `PATCH /api/onboarding/progress`

The primary product goal remains improving week-one retention by helping users reach their first saved story.

**Critical acceptance criterion:** A returning user who abandons onboarding at Step 4 must resume exactly where they left off.

The restoration of unsaved Step 4 response text remains an open clarification.

## 2. Prioritized Implementation Task Checklist

### P0 — Critical: Progress Persistence and Resume

**Task 1 — Implement Persistent Progress Storage**

- [ ] Define the database schema for storing onboarding progress per user.
- [ ] Store the current step, completed steps, and last updated timestamp.
- [ ] Ensure progress records are associated with authenticated users.
- [ ] Add a safe database migration for existing installations.

**Related endpoint:** GET and PATCH `/api/onboarding/progress`

**Task 2 — Implement PATCH /api/onboarding/progress**

- [ ] Create an authenticated PATCH endpoint.
- [ ] Validate the submitted step index and completed-step data.
- [ ] Save progress after a step is successfully completed.
- [ ] Prevent invalid or backward progress updates unless explicitly supported.
- [ ] Handle repeated requests safely.
- [ ] Return appropriate HTTP status codes for invalid or failed requests.

**Related endpoint:** PATCH `/api/onboarding/progress`

**Task 3 — Implement GET /api/onboarding/progress**

- [ ] Create an authenticated GET endpoint.
- [ ] Retrieve progress for the current user.
- [ ] Return a valid initial state when no saved progress exists.
- [ ] Ensure one user cannot access another user's progress.
- [ ] Return a consistent response structure.

**Related endpoint:** GET `/api/onboarding/progress`

**Task 4 — Restore Frontend Progress**

- [ ] Extend `useStoryProgress` to support restoring saved progress.
- [ ] Load saved progress when onboarding initializes.
- [ ] Restore the current step and completed-step state.
- [ ] Prevent default state from overwriting restored progress.
- [ ] Derive `progressPercent` from the restored hook state.

**Related endpoint:** GET `/api/onboarding/progress`

**Task 5 — Integrate Progress Saving**

- [ ] Call PATCH only after the current step is successfully completed.
- [ ] Keep visual progress updates derived from the existing hook.
- [ ] Handle persistence failures without silently losing progress.
- [ ] Avoid duplicate or conflicting progress updates.

**Related endpoint:** PATCH `/api/onboarding/progress`

### P1 — High: Reliability and User Experience

**Task 6 — Validate Step 4 Resume Behavior**

- [ ] Complete Steps 1–3.
- [ ] Reach Step 4.
- [ ] Exit or refresh the application.
- [ ] Return using the same account.
- [ ] Verify that Step 4 is restored.
- [ ] Verify that Steps 1–3 remain completed.
- [ ] Verify that the progress indicator shows the restored state.
- [ ] Verify that no duplicate story submissions occur.

**Related endpoints:** GET and PATCH `/api/onboarding/progress`

**Task 7 — Verify Story Saving and Step Transitions**

- [ ] Prevent advancing when a story save fails.
- [ ] Preserve user input after a failed save.
- [ ] Ensure successful saves trigger the expected progress update.
- [ ] Verify that all four onboarding prompts remain accessible.
- [ ] Maintain smooth transitions without unnecessary loading screens.

**Task 8 — Verify Inline Guidance**

- [ ] Ensure `OnboardingGuidance.jsx` appears above Step 4.
- [ ] Confirm guidance remains visible after restoring Step 4.
- [ ] Keep guidance separate from `PromptCard.jsx`.
- [ ] Confirm that adding new prompts does not accidentally move the guidance.

### P2 — Medium: Testing and Polish

**Task 9 — Automated API and Integration Tests**

- [ ] Test GET with existing and missing progress records.
- [ ] Test PATCH with valid and invalid payloads.
- [ ] Test authentication and user isolation.
- [ ] Test repeated PATCH requests.
- [ ] Test out-of-order progress updates.
- [ ] Test progress restoration after a refresh.
- [ ] Test failed API requests and recovery behavior.

**Task 10 — Final Validation and Code Review**

- [ ] Run the full Jest API test suite.
- [ ] Run available frontend or end-to-end tests.
- [ ] Manually complete and resume the onboarding flow.
- [ ] Review accessibility and progress display.
- [ ] Commit implementation changes with descriptive messages.
- [ ] Open a Pull Request for Lena and Omar to review.

## 3. Technical Risks and Mitigation

| Risk | Potential Impact | Mitigation |
|---|---|---|
| Concurrent or out-of-order PATCH requests | Older progress overwrites newer progress | Validate step transitions and use transactional or version-aware updates |
| Hook state overwritten during initialization | Returning users restart at Step 1 | Restore server progress before enabling normal step progression |
| Duplicate PATCH requests | Inconsistent completion state | Make progress updates idempotent |
| Story save succeeds but progress PATCH fails | User progress and saved stories become inconsistent | Define retry and reconciliation behavior |
| Additional requests for progress rendering | Violates Lena's acceptance criteria | Calculate progress locally using `useStoryProgress` |
| Cross-user access to progress | Privacy and security issue | Enforce authentication and user ownership |
| Step 4 guidance depends on final array index | Guidance appears on the wrong prompt if the sequence changes | Associate guidance with a stable prompt identifier |
| Missing database schema or seed data | API failures during development and testing | Use repeatable migrations and isolated test initialization |

## 4. Implementation Dependencies

The recommended implementation order is:

1. Confirm progress data structure and migration strategy.
2. Implement the authenticated PATCH endpoint.
3. Implement the authenticated GET endpoint.
4. Integrate frontend progress restoration.
5. Integrate progress persistence after successful step completion.
6. Validate Step 4 resume behavior.
7. Add error-handling and integration tests.
8. Complete final review and testing.

Database persistence must be available before frontend restoration can be tested reliably.

Step transitions and progress calculations must continue to satisfy the existing acceptance criteria.

## 5. Required Acceptance Tests

### Test A — Step 4 Resume

1. Start onboarding with an authenticated user.
2. Complete Steps 1, 2, and 3.
3. Reach Step 4.
4. Leave or refresh the application.
5. Return with the same user.
6. Verify that Step 4 is displayed.
7. Verify that Steps 1–3 remain completed.
8. Verify that the progress indicator reflects the restored progress.

**Expected result:** The user resumes at Step 4 instead of restarting onboarding.

### Test B — User Isolation

1. Save onboarding progress for User A.
2. Authenticate as User B.
3. Request saved onboarding progress.
4. Verify that User B cannot access User A's progress.

**Expected result:** Progress is isolated by authenticated user.

### Test C — Out-of-Order PATCH Requests

1. Save a valid progression state at Step 3.
2. Send an older progress update for Step 2.
3. Retrieve the saved progress.

**Expected result:** An outdated request must not incorrectly overwrite newer progress, according to the approved progression rules.

### Test D — Failed Story Save

1. Enter a valid response.
2. Simulate a failed story-save request.
3. Check the current onboarding step and response text.

**Expected result:** The user should not advance or lose their input after a failed story save.

## 6. Open Questions for Omar and Lena

**Decision Needed 1 — Partial Response Restoration**

Does "resume exactly where they left off" require restoring unsaved Step 4 text, or only the saved step position and completed-step state?

**Owner:** Omar

**Status:** Pending clarification.

**Decision Needed 2 — Progress Persistence Failure**

Should users be allowed to continue when PATCH fails, with a later retry, or should progression be blocked until persistence succeeds?

**Owners:** Omar and Lena

**Status:** Pending implementation review.

**Decision Needed 3 — Initial Restoration Request**

Confirm that a single GET request during onboarding initialization is acceptable, while repeated progress-bar rendering requests remain prohibited.

**Owner:** Lena

**Status:** Pending confirmation.

## 7. Deliverables

The implementation work will produce:

- Authenticated GET and PATCH onboarding progress endpoints.
- Database persistence and migration support.
- Updated frontend progress restoration and saving behavior.
- Step 4 resume functionality.
- Automated tests and manual validation evidence.
- Git commits and a Pull Request for code review.

## 8. Conclusion

This implementation plan breaks the Week 4 onboarding work into prioritized, testable tasks.

The highest priority is implementing reliable progress persistence and ensuring that returning users resume at Step 4 rather than restarting onboarding.

The plan also identifies technical risks involving concurrent PATCH requests, React hook initialization, duplicate updates, authentication, and failed persistence.

These tasks provide a clear implementation sequence for Lena and Omar to review before coding begins.