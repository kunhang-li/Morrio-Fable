# Week 5 — Story Editor Component Audit & Scaffolding

## 1. Objective

This task focuses on reviewing the existing Story Editor for performance, accessibility, and reliability issues, then creating reusable component scaffolding for future improvements.

The audit follows the Week 5 research priorities: save reliability, writing guidance, and interface simplification.

## 2. Component Audit Findings

| Component | Finding | Priority | Proposed Action |
|---|---|---|---|
| StoryEditor | Autosave runs on a 30-second interval, with a separate 500ms inactivity check | P0 | Review save timing and reduce the unsaved-data window |
| StoryEditor | Failed autosaves may leave unsaved content vulnerable to loss | P0 | Improve recovery and retry handling |
| StoryEditor | Save status UI is embedded inside the main editor | P1 | Extract reusable EditorSaveStatus component |
| StoryEditor | Writing inputs lack associated labels | P1 | Add accessible input labels |
| StoryEditor | Writing expectations are not explained | P1 | Add EditorWritingGuidance component |
| MediaTimeline | Media loading errors are silently ignored | P1 | Improve error reporting |
| MediaTimeline | File input lacks an associated label | P2 | Add an accessible file-input label |
| MediaTimeline | Media items use placeholder visuals | P2 | Review media preview presentation in future work |

## 3. Performance Review

The editor uses React state and refs to manage editing and saving.

The existing autosave implementation uses a 30-second interval and a 500ms delay to determine when editing has settled.

This creates a potential delay between the user's final edit and the next save attempt.

The media timeline also fetches data when its story ID or user ID changes.

Further profiling is needed before concluding that these patterns cause measurable rendering performance problems.

## 4. Accessibility Review

The audit identified opportunities to improve accessibility:

- Associate visible labels with story inputs.
- Give the media upload input an accessible name.
- Announce save failures and status changes.
- Improve feedback when loading or uploading media fails.
- Review keyboard navigation and focus behavior.
## Accessibility Implementation Examples

### 1. Story Title Label

Added an explicit label associated with the title input.

```jsx
<label htmlFor="story-title">Story title</label>
<input id="story-title" ... />
```

### 2. Story Content Label

Added an accessible label for the main writing area.

```jsx
<label htmlFor="story-content">Your story</label>
<textarea id="story-content" ... />
```

### 3. Media Upload Label

Added an associated label for the file upload control.

```jsx
<label htmlFor="story-media-upload">
  Add an image to your story
</label>
<input id="story-media-upload" type="file" ... />
```

### 4. Accessible Error Feedback

Added an alert role for upload errors.

```jsx
{uploadError && (
  <p role="alert" style={{ color: 'red' }}>
    {uploadError}
  </p>
)}
```

These changes improve input accessibility and provide clearer feedback for assistive technology users.

## 5. Component Scaffolding

Two components were introduced:

**EditorSaveStatus.jsx**

Separates saving feedback from the main editor, including success, pending, and failure states with a retry action.

**EditorWritingGuidance.jsx**

Provides brief writing guidance to reduce uncertainty about how much users should write.

The existing StoryEditor remains responsible for saving and coordinating editing state.

## 6. Backend Audit Notes

The existing stories API supports story creation, updates, draft saving, and media upload.

Potential improvement areas include stronger validation for story updates, safer media-upload restrictions, and consistent database resource handling.

These are recommendations for future implementation, not completed fixes in this scaffolding task.

## 7. Verification

After integrating the components, verify that:

- The editor renders successfully.
- Existing story saving and autosaving still work.
- Save status messages and retry controls appear correctly.
- Writing guidance is visible.
- Story inputs and media upload controls have accessible labels.
- Existing automated tests still pass.

## 8. Next Steps

Prioritize save reliability and recovery, followed by improved writing guidance and a simplified initial editor experience.

The new components provide a foundation for these improvements without replacing the existing editor architecture.