# Week 6 — Story Editor Core Improvements Implementation

## 1. Implementation Overview

During Week 6, I worked on improving the Morrio Fable Story Editor, focusing on three priority areas: **P0 Autosave Reliability, P1 Writing Guidance, and P2 Media Attachment UX**.

The main objective was to make the Story Editor more reliable, easier to use, and more supportive of users throughout the writing process.

The implementation was completed in stages. I first focused on preventing the loss of user-written content through more reliable autosave behavior. Next, I improved writing guidance to help users start their stories. Finally, I enhanced the media attachment experience by adding failed-upload retry functionality and clearer upload feedback.

Throughout the implementation process, I incorporated code review feedback and expanded the automated test coverage to verify the new features.

## 2. P0 — Autosave Reliability

### Backend Implementation

I updated the `PATCH /api/stories/:id/draft` endpoint in `server/routes/stories.js`.

The endpoint now updates only the `draft_content` column in the SQLite database, leaving the story title unchanged. This prevents autosave requests from unintentionally overwriting title changes.

The endpoint returns appropriate HTTP responses:

- **200 OK** when the draft is successfully updated.
- **400 Bad Request** when the draft content is missing or invalid.
- **401 Unauthorized** when authentication is missing.
- **404 Not Found** when the story does not exist or does not belong to the authenticated user.

I also added a regression test to verify that saving draft content does not modify the existing story title.

### Frontend Implementation

I improved `StoryEditor.jsx` to support reliable automatic draft saving.

The autosave system follows the approved specifications of a **30-second save interval** and a **500ms editing debounce**.

The implementation includes:

- Using `setInterval` to check for unsaved draft content every 30 seconds.
- Using a 500ms debounce to determine when the user's input has settled.
- Sending only `draft_content` to the backend PATCH endpoint.
- Avoiding unnecessary autosave requests when only the story title changes.
- Preserving unsaved text when a request fails.
- Providing retry functionality for unsuccessful draft saves.
- Maintaining accurate save status messages, including unsaved changes, saving, saved, and failed states.
- Cleaning up the autosave interval using `clearInterval` when the component unmounts.
- Comparing current content against the saved snapshot to prevent older responses from incorrectly marking newer edits as saved.

### Design Decisions

The 30-second interval provides periodic protection against lost work without making a network request after every keystroke.

The 500ms debounce ensures that autosave only processes settled content.

I also separated draft content persistence from title persistence so that the frontend accurately reflects which changes have been saved.

## 3. P1 — Writing Guidance Improvements

After receiving feedback that P1 functionality was missing from the initial implementation, I expanded the `EditorWritingGuidance.jsx` component.

The previous version offered limited static guidance. The updated component now includes more useful writing assistance.

### Writing Prompts

I added short suggestions to help users start writing.

The guidance encourages users to describe meaningful personal experiences, memorable moments, important people, or places that matter to them.

These suggestions help reduce the uncertainty users may experience when opening an empty Story Editor.

### Encouragement for Short Drafts

The guidance explains that users can begin with just a few sentences and continue writing later.

This helps communicate that users do not need to complete an entire story in one session.

### Live Word Counter

I implemented a word counter that automatically updates as the user types.

The component receives the current `content` state from `StoryEditor.jsx` and calculates the number of words using whitespace-based splitting.

The implementation also handles empty input and extra whitespace correctly.

### Design Decisions

Instead of introducing a complex rich-text editing framework, I chose lightweight writing guidance.

This approach provides useful writing support without increasing the complexity of the editor or affecting the autosave functionality.

## 4. P2 — Media Attachment UX Improvements

I completed the P2 media attachment improvements by extending the existing `MediaTimeline.jsx` component.

The goal was to improve feedback during media uploads and allow users to recover from failed uploads without restarting the attachment process.

### Upload Status Feedback

The component displays an uploading status while a media request is in progress.

The file input is disabled during uploading to prevent additional upload attempts.

### Upload Failure Handling

When an upload fails, the component displays a clear error message instead of leaving users uncertain about whether their file was saved.

The failed temporary media item is removed from the timeline, preventing unsuccessful uploads from appearing as completed attachments.

### Retry Upload Functionality

I added a **Retry Upload** feature that allows users to retry a failed upload without selecting the file again.

The component stores the failed `File` object in React state and reuses the existing upload function when the retry button is clicked.

After a successful retry, the failed-file state and error message are cleared.

### Duplicate Upload Prevention

The upload implementation uses an in-progress guard to prevent multiple upload requests from being initiated simultaneously.

Temporary media entries are replaced by confirmed server responses after successful uploads.

### Temporary Preview Cleanup

The component uses `URL.createObjectURL()` to create temporary media preview resources.

After an upload completes or fails, it calls `URL.revokeObjectURL()` to release the temporary object URL.

### Design Decisions

I reused the existing media upload logic rather than creating a separate network request flow for retries.

This keeps upload validation, status handling, temporary media management, and error recovery consistent.

These improvements make the media attachment workflow more predictable and easier to recover from when a request fails.

## 5. Automated Testing

I expanded the existing Jest test suite to cover backend functionality and React component behavior.

### Backend API Tests

The API tests verify:

- Successful story creation and retrieval.
- Authentication and request validation.
- Successful draft updates.
- SQLite draft persistence.
- Correct error responses.
- Preservation of the story title during draft-only updates.

### Story Editor Component Tests

The Story Editor tests verify:

- Autosave behavior at the 30-second interval.
- Completion of the 500ms editing debounce.
- PATCH requests containing only `draft_content`.
- Autosave timer cleanup when the component unmounts.

### Autosave Lifecycle Test Improvements

During the initial implementation, the autosave interval test unnecessarily unmounted and remounted the Story Editor.

After receiving reviewer feedback, I revised the test to use a single component lifecycle.

The updated test initializes fake timers before rendering the component, waits for the story data to load, simulates user input, and checks the autosave timing boundaries before verifying the PATCH request.

I also improved the asynchronous synchronization to avoid relying on repeated `Promise.resolve()` calls.

### Writing Guidance Tests

I added tests verifying:

- Writing guidance is displayed.
- Word count updates when content changes.
- Empty content displays a word count of zero.
- Additional whitespace is handled correctly.

### Media Attachment Tests

I added tests covering:

- Successful media uploads.
- Correct rendering of uploaded media without duplicate entries.
- Upload failure messages.
- Disabled upload controls during active requests.
- Cleanup of temporary preview URLs.
- Successful retry after an initial upload failure.

### Validation

Before the P2 additions, all 30 existing Jest tests passed. I subsequently expanded the test suite to cover the media attachment improvements.

The Vite production build also completed successfully during implementation.

These tests provide regression coverage for the main Story Editor improvements.

## 6. Challenges and Solutions

### Challenge 1: React Component Testing Environment

The project's original Jest configuration used the Node.js environment, which caused React component tests to fail because the `document` object was unavailable.

I resolved this by configuring the React component tests to use jsdom.

### Challenge 2: Autosave Timing Tests

The initial autosave test enabled fake timers after the component had already created its interval.

This caused the test to fail because advancing Jest's fake timers did not affect the existing real interval.

I fixed the timer initialization order and later improved the test to maintain a consistent component lifecycle.

### Challenge 3: Accurate Save Status

The original dirty-state comparison considered changes to both the story title and draft content.

However, the draft PATCH endpoint only persists `draft_content`.

I improved this logic so that title-only changes do not trigger unnecessary autosave requests, and the frontend does not incorrectly mark unsaved title changes as persisted.

### Challenge 4: Incomplete Implementation Scope

The first implementation primarily covered P0 autosave reliability.

Reviewer feedback showed that P1 writing guidance and P2 media attachment improvements needed more visible code changes.

I addressed this by implementing additional React functionality and introducing dedicated component-level tests.

### Challenge 5: Media Upload Failure Recovery

The existing media upload flow could display an error when an upload failed, but users had to select the file again to retry.

I improved this behavior by preserving the failed file and allowing the user to retry the same upload using a dedicated button.

## 7. Key Technical Decisions

Several decisions helped keep the implementation maintainable:

**Backend separation:** Draft PATCH requests update only `draft_content`, while title changes remain part of the normal story-saving process.

**Controlled autosave timing:** The editor uses the approved 30-second interval and 500ms debounce rather than introducing more aggressive autosave behavior.

**Lightweight writing guidance:** Writing prompts and a live word counter improve usability without adding a complex editing framework.

**Reusable media upload logic:** Failed uploads reuse the same upload function, reducing duplicated code.

**Component-level tests:** Jest and React Testing Library verify important interactions rather than relying only on manual testing.

## 8. What I Learned

This task strengthened my understanding of React state management, asynchronous operations, Express API design, and SQLite database persistence.

I gained additional experience using Jest, React Testing Library, jsdom, fake timers, mocked network requests, and component lifecycle testing.

I also learned the importance of keeping implementation documentation aligned with actual code changes.

During the review process, I initially described P1 work as completed before the corresponding code changes were included in the pull request. The feedback helped me recognize the importance of providing verifiable implementation evidence.

Most importantly, I gained experience responding to detailed code review feedback and incrementally improving a feature without unnecessarily rewriting existing functionality.

## 9. GitHub Submission

**Repository:** https://github.com/kunhang-li/Morrio-Fable

**P0 Implementation Branch:** `week6-editor-implementation`

**P1 Review Fixes Branch:** `week6-editor-review-fixes`

**P2 Media UX Branch:** `week6-media-ux-improvements`

**P0 Backend Commit:** `c83b4f1`

**P0 Pull Request:** https://github.com/kunhang-li/Morrio-Fable/pull/12

**P1 Pull Request:** https://github.com/kunhang-li/Morrio-Fable/pull/13

**P2 Pull Request:** https://github.com/kunhang-li/Morrio-Fable/pull/14

The changes were organized into separate development stages to make the implementation easier to review and test.

## 10. Final Outcome

The Week 6 Story Editor implementation addressed all three prioritized improvement areas:

**P0 — Autosave Reliability:** Improved draft persistence, error recovery, save status tracking, and backend API correctness.

**P1 — Writing Guidance:** Added writing prompts, short-draft encouragement, and a live word counter.

**P2 — Media Attachment UX:** Improved upload feedback, error handling, duplicate request prevention, temporary preview cleanup, and failed-upload retry functionality.

The implementation was supported by backend API tests, React component tests, and successful Vite production builds.

Overall, these changes provide a more reliable and user-friendly Story Editor while establishing a stronger foundation for future improvements.