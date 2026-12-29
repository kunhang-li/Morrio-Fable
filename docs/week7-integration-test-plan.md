# Week 7 — End-to-End Integration Test Plan

**Project:** Morrio Fable  
**Focus:** Onboarding Flow and Story Editor Integration  
**Status:** Planning  
**Priority:** Validate the complete user journey before release.

## 1. Objective

The goal of Week 7 is to verify that the onboarding flow and Story Editor work correctly together.

Previous development work improved onboarding progress handling, Story Editor autosave reliability, writing guidance, and media attachment functionality.

This week focuses on validating how these features interact across frontend components, backend APIs, and SQLite persistence.

The integration plan covers successful user journeys, error handling, data recovery, and regression risks.

## 2. Full User Journey

The expected user journey is:

1. User opens the application.
2. The application loads the user's onboarding progress.
3. User navigates through the onboarding prompts.
4. Onboarding progress is saved and restored correctly.
5. User completes the final onboarding step.
6. The Story Editor becomes available.
7. User enters a story title and content.
8. Writing guidance and word count update during editing.
9. Autosave saves changed draft content.
10. User can manually save the story.
11. User can attach media and retry failed uploads.
12. User leaves and returns to the story.
13. Previously saved content and associated media are restored.

Each transition must be tested to ensure that data and user state remain consistent.

## 3. Critical Integration Points

| Integration Point | Expected Behavior | Validation |
|---|---|---|
| Application → Onboarding | Correct onboarding state loads | Verify initial API state |
| Onboarding → PromptCard | Prompts appear in the correct order | Verify all steps |
| PromptCard → Progress API | Progress is persisted | Check PATCH response |
| Progress API → Onboarding | Progress restores after reload | Reload and verify |
| Final Prompt → StoryEditor | Editor opens only after completion | Verify transition |
| StoryEditor → Story API | Story is created with a valid ID | Verify POST response |
| StoryEditor → Draft API | Autosave updates draft content | Verify PATCH payload |
| Draft API → SQLite | Saved draft remains persisted | Reload and compare |
| StoryEditor → Writing Guidance | Word count tracks content | Verify live updates |
| StoryEditor → MediaTimeline | Media belongs to the correct story | Verify story association |
| MediaTimeline → Media API | Upload succeeds or reports failure | Test success and error |
| Media API → MediaTimeline | Confirmed media appears once | Verify no duplicates |

## 4. Critical User Paths

### E2E-01: First-Time User Completes Onboarding

**Priority:** P0

Steps:
1. Open the application as a new test user.
2. Start onboarding.
3. Complete each prompt in order.
4. Reach the final onboarding step.
5. Finish onboarding.

Expected:
- All prompts, including the final prompt, are displayed.
- No prompt is skipped.
- The Story Editor opens after onboarding completion.

### E2E-02: Resume Incomplete Onboarding

**Priority:** P0

Steps:
1. Complete part of onboarding.
2. Reload the application.
3. Return to onboarding.

Expected:
- Previously saved progress is restored.
- The user resumes at the correct step.
- Completed steps are not unexpectedly reset.

### E2E-03: Create and Save a New Story

**Priority:** P0

Steps:
1. Complete onboarding.
2. Open the Story Editor.
3. Enter a valid title and story content.
4. Save the story.

Expected:
- The story is created successfully.
- A valid story ID is returned.
- The title and content are associated with the correct user.
- The saved story can be retrieved.

### E2E-04: Autosave Draft Content

**Priority:** P0

Steps:
1. Open an existing story.
2. Modify the story content.
3. Allow the 500ms editing debounce to settle.
4. Wait for the next 30-second autosave interval.
5. Inspect the draft PATCH request.

Expected:
- Autosave sends only `draft_content`.
- The request targets the correct story ID.
- The database stores the updated draft.
- The existing title is not overwritten.
- The UI displays an appropriate save status.

### E2E-05: Recover After Autosave Failure

**Priority:** P0

Steps:
1. Edit story content.
2. Simulate an autosave request failure.
3. Check the editor state.
4. Retry the save.
5. Reload the story after successful persistence.

Expected:
- Entered content remains visible after failure.
- A failure message and retry action appear.
- Retry uses the existing story ID when known.
- The successfully saved draft can be restored.

### E2E-06: Writing Guidance Integration

**Priority:** P1

Steps:
1. Open the Story Editor.
2. Observe the writing suggestions.
3. Enter story content.
4. Modify the content.

Expected:
- Writing guidance is visible.
- Word count updates correctly.
- Empty content produces zero words.
- Writing guidance does not interrupt the editing or saving process.

### E2E-07: Media Upload Success

**Priority:** P1

Steps:
1. Save or create a story.
2. Select an image.
3. Upload the image.
4. Wait for the server response.
5. Reload the media timeline.

Expected:
- The attachment is associated with the active story.
- Upload status is visible.
- The confirmed attachment appears once.
- The media list remains consistent after reload.

### E2E-08: Media Upload Failure and Retry

**Priority:** P1

Steps:
1. Select an image.
2. Simulate an upload failure.
3. Observe the error message.
4. Click Retry Upload.
5. Allow the second upload to succeed.

Expected:
- The failed upload is not shown as successfully completed.
- The selected file is retained for retry.
- Retry reuses the existing upload logic.
- Only the confirmed attachment remains visible.

### E2E-09: Return to a Saved Story

**Priority:** P0

Steps:
1. Create a story.
2. Modify and save its draft.
3. Leave the editor.
4. Reopen the same story.

Expected:
- The same story ID is used.
- The stored title is restored.
- The most recently persisted draft content is restored.
- Previously saved media is associated with the story.

### E2E-10: Authentication and Story Ownership

**Priority:** P0

Steps:
1. Attempt a story or draft request without authentication.
2. Attempt to access another user's story.
3. Repeat with a valid authorized test user.

Expected:
- Requests without authentication are rejected.
- Cross-user story access is rejected.
- Authorized users can access their own stories.

## 5. Testing Strategy

The integration testing approach consists of three layers.

### Layer 1: Backend API Tests

Use Jest and Supertest to verify API validation, authentication, data persistence, and error responses.

Existing API tests in `tests/api.test.js` provide a foundation.

### Layer 2: React Component Tests

Use Jest, React Testing Library, and jsdom to verify isolated component behavior.

Relevant tests include:

- `tests/StoryEditor.test.jsx`
- `tests/EditorSaveStatus.test.jsx`
- `tests/EditorWritingGuidance.test.jsx`
- `tests/MediaTimeline.test.jsx`

These tests verify component state and interactions but do not replace full browser-based integration testing.

### Layer 3: Browser End-to-End Tests

Use Playwright to validate the full user journey in a browser.

The project already includes `@playwright/test` as a development dependency.

Planned E2E tests should verify navigation, onboarding progress, story creation, draft persistence, media interaction, and recovery after simulated failures.

## 6. Test Environment and Data

The test environment should use:

- A local frontend and backend server.
- An isolated SQLite test database.
- Dedicated test user accounts.
- Predictable onboarding and story fixtures.
- Sample image files for attachment testing.
- Controlled network responses for failure scenarios.

Tests must not modify or reset the developer's normal database.

The actual browser-test setup, fixture strategy, and server startup configuration will be verified before implementation.

## 7. Risks and Edge Cases

| Risk | Validation Approach |
|---|---|
| Final onboarding prompt is skipped | Complete every prompt in a browser test |
| Progress is lost after reload | Reload during onboarding |
| Autosave overwrites the title | Verify title remains unchanged |
| Unsaved edits are marked as saved | Edit while a save request is in progress |
| Duplicate stories are created | Verify ID reuse during ordinary retries |
| Media uploads appear twice | Verify confirmed item count |
| Failed media uploads cannot recover | Simulate failure and retry |
| Incorrect user accesses a story | Test ownership restrictions |
| Test data affects local development | Use isolated database fixtures |

## 8. Implementation Plan

**Phase 1 — Environment Preparation**

- Confirm the development server commands.
- Configure Playwright for the local application.
- Prepare isolated test data and accounts.
- Verify that tests can run without affecting development data.

**Phase 2 — Core User Journey**

- Test first-time onboarding.
- Test onboarding restoration.
- Test transition into the Story Editor.
- Test new story creation and retrieval.

**Phase 3 — Persistence and Error Handling**

- Test autosave behavior.
- Test failed saves and retry.
- Test story restoration after reload.
- Test media uploads and failed-upload recovery.

**Phase 4 — Validation and Reporting**

- Run the complete automated test suite.
- Record any integration failures.
- Fix confirmed regressions.
- Document results and remaining risks.
- Submit the implementation through a pull request.

## 9. Acceptance Criteria

Week 7 integration validation will be considered successful when:

- All four onboarding prompts can be completed in order.
- Onboarding progress is restored after a reload.
- Completing onboarding leads to the Story Editor.
- A user can create and save a story.
- Draft content can be automatically saved and restored.
- Autosave does not overwrite story titles.
- Failed saves preserve text and allow recovery.
- Writing guidance updates during editing.
- Media uploads and retry actions behave correctly.
- Unauthorized access is rejected.
- Automated tests pass without modifying the normal development database.

## 10. Deliverables

- `docs/week7-integration-test-plan.md`
- Playwright E2E tests in the implementation phase.
- Test execution results and documented regressions.
- GitHub pull request containing the Week 7 changes.

## 11. Conclusion

Week 7 focuses on validating the complete user journey rather than testing each feature in isolation.

The main priority is ensuring that onboarding, story creation, autosave, writing guidance, media attachments, and backend persistence work together reliably.

This document provides the integration points, critical user paths, and test strategy needed for the next implementation phase.