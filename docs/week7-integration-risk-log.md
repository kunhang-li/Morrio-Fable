# Week 7 — Integration Retrospective & Risk Log

## 1. Overview

During Week 7, I focused on integration testing between the onboarding flow, Story Editor, autosave functionality, and media attachment interface in Morrio Fable.

The primary objective was to verify that these components work together reliably, identify potential regressions, and document any remaining limitations before future development.

The integration tests use a hybrid approach: onboarding APIs are mocked where appropriate, while story creation and draft persistence are tested against the real Express backend and SQLite database.

## 2. Completed Testing

The following scenarios were covered:

| Test | Description | Result |
|---|---|---|
| E2E-01 | Complete all four onboarding prompts and enter the editor | Passed |
| E2E-02 | Restore onboarding progress after reloading | Passed |
| Media Upload | Ensure one upload produces only one media card | Passed |
| E2E-03 | Create and retrieve a story using the real API | Passed |
| E2E-04 | Save draft content without overwriting the story title | Passed |
| E2E-05 | Verify automatic draft saving using a simulated 30-second interval | Passed |
| E2E-06 | Simulate autosave failure and verify successful retry | Passed |

Additional validation included 35 passing Jest tests and a successful Vite production build.

## 3. Known Limitations and Risk Log

### Risk 1 — Incomplete Real Onboarding Persistence Coverage

**Severity:** Medium  
**Status:** Open — additional coverage recommended

The onboarding tests use mocked API responses to simulate progress updates and restoration. This provides reliable UI testing but does not fully verify persistence through the actual onboarding database endpoints.

**Potential impact:** An issue in the real backend or database integration could remain undetected.

**Recommended action:** Add an integration test using the real onboarding API and an isolated test database.

### Risk 2 — Autosave Timing and Network Conditions

**Severity:** Medium  
**Status:** Partially covered

The autosave test uses Playwright's clock functionality to simulate the 30-second interval. This efficiently verifies the timer and persistence behavior without introducing a long test delay.

However, this does not cover every possible real-world timing or network condition.

**Potential impact:** Slow responses, interrupted connections, or overlapping save requests may cause unexpected behavior.

**Recommended action:** Add coverage for delayed responses, repeated edits during saving, and interrupted requests.

### Risk 3 — Recovery After Lost Server Responses

**Severity:** Medium  
**Status:** Open — additional coverage recommended

E2E-06 verifies that a failed autosave request can be retried successfully. The test simulates an HTTP failure and confirms that the user's content remains available.

The scenario where the server saves successfully but the response is lost has not been fully verified.

**Potential impact:** The client may be uncertain whether the latest changes were persisted.

**Recommended action:** Add tests for lost responses and verify that retry behavior does not create duplicate records or overwrite newer content.

### Risk 4 — Media Upload Recovery and Cleanup

**Severity:** Low–Medium  
**Status:** Partially covered

The existing test suite includes media upload and retry scenarios. However, full browser-level validation with real file storage, interrupted transfers, and abandoned uploads remains limited.

**Potential impact:** Failed uploads may leave temporary files or inconsistent media records under certain conditions.

**Recommended action:** Extend integration tests to cover real file persistence, cleanup, and recovery after interrupted uploads.

### Risk 5 — Cross-User Access and Authorization

**Severity:** Medium  
**Status:** Not fully covered by Week 7 E2E tests

The persistence tests primarily operate using one test user. Cross-user access restrictions have not been comprehensively verified in the current browser integration suite.

**Potential impact:** Authorization regressions could expose another user's story or media data.

**Recommended action:** Add tests confirming that one user cannot read or modify another user's stories, drafts, or media attachments.

## 4. Issues Resolved During Integration Testing

The following testing issues were identified and addressed:

- Corrected incomplete onboarding API mocks that initially caused test initialization failures.
- Improved Playwright element selection to avoid ambiguous matches between the story textarea and media upload controls.
- Updated the Playwright configuration to prevent unintended reuse of an existing development server.
- Added tests for autosave persistence and recovery after failed requests.
- Corrected formatting inconsistencies identified during review.

The remaining risks listed above are coverage gaps or potential edge cases, not confirmed production defects.

## 5. Retrospective

The hybrid testing approach was effective because it allowed the UI workflow to remain predictable while still validating important backend persistence behavior.

One challenge was distinguishing failures caused by test setup from failures in the actual application. For example, incomplete API mocks and ambiguous element locators initially caused Playwright errors. Investigating these issues helped improve the reliability of the test suite.

The reviewer feedback was also useful. The initial integration coverage did not fully test autosave and recovery, so I added scenarios that verify both successful draft persistence and user recovery after a failed request.

If I repeated this work, I would define shared test helpers earlier, isolate the test database from the beginning, and include failure recovery scenarios in the first version of the test plan.

## 6. Recommended Next Steps

1. Expand real backend coverage for onboarding progress and cross-user authorization.
2. Test autosave behavior under delayed responses and interrupted network connections.
3. Improve shared Playwright helpers to reduce repeated onboarding navigation code.
4. Extend media upload integration tests to cover actual file persistence and cleanup.

## 7. Team Communication

This document is intended for Lena and Omar to review before further integration or release work.

The risks should be reviewed alongside the Week 7 integration test PRs so the team can prioritize any remaining coverage gaps.