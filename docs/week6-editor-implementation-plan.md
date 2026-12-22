# Week 6 — Story Editor Implementation Plan

**Project:** Morrio Fable  
**Week:** 6  
**Task:** Story Editor Implementation Planning  
**Status:** Approved by Lena  
**Implementation Branch:** `week6-editor-autosave-implementation`

## 1. Objective

The goal of Week 6 is to implement the Story Editor improvements identified during Week 5, with save reliability as the highest priority.

Based on Priya's engagement data, 14% of editing sessions experience save failures, and 80% of affected users never return. This makes save reliability a critical retention concern.

The implementation will build on the existing Story Editor architecture rather than replacing it.

## 2. Confirmed Implementation Scope

### P0 — Save Reliability (Required)

P0 is mandatory and must be completed before other improvements are prioritized.

The implementation will focus on:

- Maintaining the approved 30-second autosave interval.
- Maintaining the 500ms editing debounce.
- Improving saving status feedback.
- Preserving unsaved text when save requests fail.
- Supporting retry after failed saves.
- Preventing duplicate stories during retries.
- Restoring saved draft content when users return.
- Maintaining consistency when users continue editing during a save.

**Important:** The autosave timing must not be changed to a 1-second inactivity timer. Lena explicitly rejected that proposal because it conflicts with the accepted feature specification.

### P1 — Writing Guidance (Conditional)

P1 will only proceed after P0 is stable.

Planned improvements:

- Refine the existing `EditorWritingGuidance.jsx` component.
- Provide concise instructions to help users begin writing.
- Keep guidance accessible and non-blocking.
- Preserve the existing writing workflow.

### P2 — Interface Simplification (Optional)

P2 has the lowest priority.

Potential improvements:

- Reduce visual distractions when opening the editor.
- Make the writing area and primary Save action more prominent.
- Reduce unnecessary secondary controls without removing functionality.

**Scope Constraint:** P2 will be dropped if completing it could compromise P0 quality or testing.

## 3. P0 Acceptance Criteria

The following criteria define successful autosave implementation.

### AC1 — Autosave Timing

- Autosave checks run at a 30-second interval.
- A 500ms debounce determines whether editing has settled.
- Autosave does not attempt to persist unchanged content.
- The implementation does not introduce a 1-second autosave mechanism.

**Expected Result:** Autosave follows the approved timing specification.

### AC2 — Save Status Feedback

The editor clearly communicates the following states:

- Unsaved changes
- Saving...
- Saved
- Save failed

**Expected Result:** Users receive accurate feedback about their save status.

### AC3 — Failure Recovery

- Failed save requests do not clear the user's current text.
- A failed save displays an error state.
- Users can retry saving their draft.
- Successful retries update the displayed save status.

**Expected Result:** A temporary save failure does not cause the current editor content to disappear.

### AC4 — Duplicate Prevention

- A newly created Story ID is reused for later draft saves.
- Retrying a failed draft save does not create another Story.
- Existing stories are updated rather than recreated.

**Expected Result:** Retry operations do not create duplicate story records in the normal confirmed-ID flow.

### AC5 — Draft Restoration

- Successfully saved drafts are stored in SQLite.
- Opening an existing story loads its saved draft.
- Saved draft content is restored into the editor.

**Expected Result:** Users can return to an existing story and continue from the last successfully persisted draft.

### AC6 — Data Consistency (Additional Safeguard)

- Changes made during an ongoing save remain in the editor.
- An older save response must not incorrectly mark newer edits as saved.
- The editor accurately distinguishes saved content from newer unsaved content.

**Expected Result:** Save-state feedback accurately represents the current editing state.

### AC7 — Automated Testing (Additional Safeguard)

Add regression tests covering:

- Successful autosave persistence.
- Failed save responses.
- Retry behavior.
- Duplicate prevention.
- Draft restoration.
- Editing while a save request is pending.

**Expected Result:** Relevant automated tests pass without breaking existing functionality.

## 4. Existing Architecture

The implementation will extend the following components and modules.

| File | Responsibility | Planned Action |
|---|---|---|
| `StoryEditor.jsx` | Editing state, autosave scheduling, story persistence | Improve reliability and error handling |
| `EditorSaveStatus.jsx` | Save status and retry interface | Refine status presentation |
| `EditorWritingGuidance.jsx` | Writing guidance | Optional P1 refinement |
| `MediaTimeline.jsx` | Story media upload and display | Preserve existing behavior; optional P2 review |
| `server/routes/stories.js` | Story creation, updating, and draft persistence | Review validation and retry behavior |
| `tests/api.test.js` | Backend API tests | Expand persistence and failure coverage |

The existing component structure from Week 5 should be reused instead of recreated.

## 5. Shared Utilities and Dependencies

The implementation will review whether shared utilities require changes.

### Autosave Scheduling

Review the interaction between:

- `AUTOSAVE_INTERVAL`
- `DEBOUNCE_DELAY`
- `dirtyRef`
- `settledRef`
- `busyRef`

These mechanisms should coordinate autosave requests without changing the approved timing behavior.

### Story API

Review existing endpoints:

- `POST /api/stories`
- `PUT /api/stories/:id`
- `PATCH /api/stories/:id/draft`
- `GET /api/stories/:id`

Changes should preserve existing response formats unless necessary for reliability.

### State Management

Review the use of:

- `latestRef` for current editor content.
- `persistedRef` for successfully saved content.
- `storyIdRef` for persistent Story identity.
- `createdHereRef` for avoiding unnecessary reloads.

Shared logic should only be extracted into utilities when reuse or maintainability justifies the additional abstraction.

**No new shared utility is mandatory at the planning stage.**

## 6. Technical Risks and Mitigation

| Technical Risk | Potential Impact | Mitigation |
|---|---|---|
| Saving while the user continues typing | New edits could be incorrectly marked as saved | Compare saved snapshots against current content |
| Duplicate requests during retry | Duplicate Story creation | Reuse confirmed Story IDs and guard concurrent requests |
| Save failure during editing | Unsaved content could be lost on navigation | Preserve editor state and expose Retry |
| Delayed autosave interval | User may leave before the next scheduled save | Make unsaved status clear and retain manual Save |
| Unexpected API responses | Incorrect save state | Validate HTTP response and returned data |
| React component remount | Unsaved local edits may disappear | Verify draft restoration and document limitations |
| Existing functionality regressions | Story editing or media features could break | Run regression tests and manual checks |

## 7. Implementation Task Checklist

### Phase 1 — P0 Reliability

- [ ] Review the current autosave flow.
- [ ] Confirm the 30-second interval and 500ms debounce.
- [ ] Verify dirty-state detection.
- [ ] Verify save-state transitions.
- [ ] Improve failed-save recovery.
- [ ] Verify Retry uses existing Story IDs.
- [ ] Protect changes made during pending requests.
- [ ] Verify draft restoration.

### Phase 2 — Testing

- [ ] Test successful draft persistence.
- [ ] Test save failure and retry.
- [ ] Test multiple edits during saving.
- [ ] Test duplicate prevention.
- [ ] Test reopening a saved draft.
- [ ] Run the complete Jest test suite.
- [ ] Run the Vite production build.
- [ ] Manually validate saving and reopening a story.

### Phase 3 — Conditional Improvements

Only after P0 is validated:

- [ ] Refine writing guidance (P1).
- [ ] Review interface simplification (P2).
- [ ] Drop P2 if it introduces unnecessary risk or delays.

### Phase 4 — Code Review

- [ ] Commit implementation changes to a feature branch.
- [ ] Push changes to GitHub.
- [ ] Open a Pull Request.
- [ ] Include implementation and testing evidence.
- [ ] Request Lena's review before merging into main.

## 8. Testing Strategy

### Backend Testing

Use Jest and Supertest to validate:

- Successful draft creation and updates.
- Invalid draft requests.
- Failed persistence responses.
- Story ownership checks.
- Saved content retrieval.

### Frontend Testing

Verify:

- Correct Save Status transitions.
- Autosave eligibility after editing has settled.
- Behavior when saving fails.
- Retry behavior.
- Preservation of newer edits during an ongoing save.

Frontend interaction tests may require additional test tooling beyond the existing backend Jest suite.

### Manual Testing

1. Open the Story Editor.
2. Enter a title and content.
3. Stop editing and allow autosave to run.
4. Verify the saved status.
5. Reopen the story and confirm the draft is restored.
6. Simulate a failed save and verify the error state.
7. Retry and verify that the existing Story ID is reused.
8. Confirm newer edits remain unsaved until successfully persisted.

## 9. Deliverables

Week 6 deliverables include:

- Updated Story Editor save reliability implementation.
- Improved failure handling and retry behavior.
- Validated draft restoration.
- Automated regression tests.
- Updated technical documentation as needed.
- A feature branch and Pull Request for code review.

P1 and P2 improvements will only be delivered if P0 is completed successfully.

## 10. Lena Sign-off

**Approver:** Lena  
**Approval Status:** Approved  
**Implementation Branch:** `week6-editor-autosave-implementation`

### Confirmed Requirements

Lena confirmed:

- P0 Save Reliability is mandatory for Week 6.
- P1 Writing Guidance and P2 Interface Simplification are conditional on P0 being stable.
- P2 should be dropped if time or technical risk threatens P0.
- Autosave must follow the approved 30-second interval and 500ms debounce.
- The previously suggested 1-second inactivity autosave is not part of the accepted feature specification.

After reviewing the corrected acceptance-criteria breakdown, Lena explicitly approved the proposed scope and instructed that the plan be committed before implementation begins.

### Approval Record

Lena's confirmation:

> "That breakdown is clean. I'll sign off on this scope."

No additional scope clarification is required before implementation.

## 11. Conclusion

Week 6 will prioritize making the Story Editor saving workflow more reliable without changing its approved autosave timing.

The implementation will preserve the existing architecture, strengthen failure handling and data consistency, and verify that successfully saved drafts can be restored.

After completing and validating P0, the remaining time may be used for writing guidance or interface simplification.

The approved implementation plan provides a clear scope and measurable acceptance criteria for development and code review.