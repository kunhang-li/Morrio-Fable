# Week 6 — Story Editor Developer Guide

## 1. Overview

This document describes the Week 6 improvements to the Morrio Fable Story Editor, including component behavior, utility functions, API interactions, and testing.

The implementation covers three priority areas:

- **P0:** Autosave reliability.
- **P1:** Writing guidance and live word counting.
- **P2:** Media attachment UX and failed-upload recovery.

The purpose of this guide is to help developers understand, maintain, and extend the updated editor.

## 2. Component Architecture

The Story Editor consists of four main React components.

| Component | File | Responsibility |
|---|---|---|
| StoryEditor | `client/src/components/StoryEditor.jsx` | Manages story input, draft persistence, manual saves, and autosave scheduling. |
| EditorSaveStatus | `client/src/components/EditorSaveStatus.jsx` | Displays autosave status and retry controls. |
| EditorWritingGuidance | `client/src/components/EditorWritingGuidance.jsx` | Displays writing suggestions and calculates the live word count. |
| MediaTimeline | `client/src/components/MediaTimeline.jsx` | Loads media attachments, handles uploads, and supports retry after failure. |

### Component Relationship

```text
StoryEditor
├── EditorWritingGuidance
├── EditorSaveStatus
└── MediaTimeline
```

`StoryEditor` is the parent component. It manages story content and provides the necessary properties and callbacks to its child components.

## 3. StoryEditor Component

**File:** `client/src/components/StoryEditor.jsx`

### Props

| Prop | Purpose |
|---|---|
| `userId` | Identifies the authenticated user making API requests. |
| `storyId` | Optional ID of an existing story to load and edit. |
| `onStorySaved` | Callback invoked when a story is created or saved. |

### Behavior

When an existing `storyId` is provided, the component retrieves the story through `GET /api/stories/:id`.

The editor restores `draft_content` when available, otherwise falling back to the saved `content`.

The component maintains the story title, body content, save status, and active story ID using React state and refs.

### Autosave Scheduling

The editor uses:

```javascript
const AUTOSAVE_INTERVAL = 30000;
const DEBOUNCE_DELAY = 500;
```

A React `useEffect` creates a 30-second interval that calls `saveDraft()`.

The effect returns a cleanup function using `clearInterval()` to prevent the interval from continuing after the component unmounts.

A 500ms debounce tracks when editing has settled.

### Important Functions

**`handleChange(field, value)`**

Updates the title or content state, tracks the latest input, and marks the editor as having unsaved changes.

**`saveDraft(force = false)`**

Saves changed draft content using `PATCH /api/stories/:id/draft`.

It skips unnecessary requests when the content has not changed and prevents overlapping save operations.

If the story does not exist yet, the function creates a story first and reuses its returned ID for subsequent draft updates.

The `force` parameter allows the retry action to bypass the settled-input check.

**`handleSave(event)`**

Handles manual story saving.

For a new story, it uses `POST /api/stories`.

For an existing story, it uses `PUT /api/stories/:id`.

Unlike autosave, manual saving includes the story title.

### Example Usage

```jsx
<StoryEditor
  userId={1}
  storyId={12}
  onStorySaved={(id) => console.log('Saved story:', id)}
/>
```

## 4. EditorSaveStatus Component

**File:** `client/src/components/EditorSaveStatus.jsx`

### Props

| Prop | Purpose |
|---|---|
| `status` | Current save status message. |
| `onRetry` | Callback used to retry a failed draft save. |

### Behavior

The component displays feedback such as:

- `Unsaved changes`
- `Saving...`
- `Saved just now`
- `Save failed — click to retry`

When a save fails, the component provides a retry action.

### Example Usage

```jsx
<EditorSaveStatus
  status={saveStatus}
  onRetry={() => saveDraft(true)}
/>
```

## 5. EditorWritingGuidance Component

**File:** `client/src/components/EditorWritingGuidance.jsx`

### Props

| Prop | Purpose |
|---|---|
| `content` | Current story text used to calculate the word count. |

### Behavior

The component provides short writing suggestions and encourages users to begin with a few sentences.

It also displays a live word counter.

The word count is calculated by trimming the content and splitting the remaining text by whitespace.

Empty content produces a word count of zero.

### Example Usage

```jsx
<EditorWritingGuidance content={content} />
```

As the `content` prop changes, the word count updates automatically without additional API requests.

## 6. MediaTimeline Component

**File:** `client/src/components/MediaTimeline.jsx`

### Props

| Prop | Purpose |
|---|---|
| `storyId` | Identifies the story associated with the media attachments. |
| `userId` | Identifies the user for authenticated API requests. |

### Behavior

The component retrieves existing attachments using:

`GET /api/stories/:id/media`

Users can select an image for upload. The component temporarily adds an upload entry while sending the request.

Successful uploads replace the temporary entry with the server-confirmed media record.

Failed uploads remove the temporary entry and display an error message.

### Important Functions

**`handleUpload(file)`**

Uploads a selected file using `POST /api/stories/:id/media` and `FormData`.

It manages upload status, temporary media entries, and success or error handling.

**`handleFileChange(event)`**

Reads the selected file from the file input and passes it to `handleUpload()`.

**`retryUpload()`**

Retries uploading the previously failed file.

The component stores the failed `File` object in `failedFile`, allowing users to retry without selecting the file again.

### Temporary Resource Cleanup

The component uses `URL.createObjectURL(file)` for temporary upload resources.

After each upload attempt, `URL.revokeObjectURL()` releases the temporary URL.

### Example Usage

```jsx
<MediaTimeline
  storyId={activeStoryId}
  userId={userId}
/>
```

## 7. API Changes

### PATCH /api/stories/:id/draft

**File:** `server/routes/stories.js`

This endpoint updates only the `draft_content` column in the SQLite `stories` table.

Example request:

```http
PATCH /api/stories/12/draft
Content-Type: application/json
x-user-id: 1
```

```json
{
  "draft_content": "Updated story draft"
}
```

Example successful response:

**HTTP 200 OK**

Returns the updated story record.

### Response Codes

| Status | Meaning |
|---|---|
| 200 | Draft successfully updated. |
| 400 | Missing or invalid `draft_content`. |
| 401 | Missing authentication. |
| 404 | Story does not exist or is not owned by the current user. |
| 500 | Server error while saving the draft. |

### Database Operation

```sql
UPDATE stories
SET draft_content = ?
WHERE id = ? AND user_id = ?;
```

The endpoint intentionally does not update `title`.

### Other Existing API Endpoints

| Endpoint | Purpose |
|---|---|
| `GET /api/stories/:id` | Load an existing story. |
| `POST /api/stories` | Create a new story. |
| `PUT /api/stories/:id` | Update an existing story through manual saving. |
| `GET /api/stories/:id/media` | Retrieve media attachments. |
| `POST /api/stories/:id/media` | Upload a media attachment. |

## 8. Testing

The project uses Jest, React Testing Library, and jsdom.

### Backend Tests

**File:** `tests/api.test.js`

These tests verify draft persistence, validation, authentication, and protection against unintended title changes.

### Story Editor Tests

**File:** `tests/StoryEditor.test.jsx`

Tests cover autosave timing, PATCH payloads, and interval cleanup.

Fake timers are initialized before rendering the component to allow Jest to control the 30-second interval.

### Save Status Tests

**File:** `tests/EditorSaveStatus.test.jsx`

Tests cover status messages and retry interactions.

### Writing Guidance Tests

**File:** `tests/EditorWritingGuidance.test.jsx`

Tests cover writing guidance, word count updates, and extra whitespace handling.

### Media Timeline Tests

**File:** `tests/MediaTimeline.test.jsx`

Tests cover upload success, failure, upload-state feedback, temporary URL cleanup, and retry functionality.

### Running Tests

From the project root:

```bash
npm test
```

Run a production build:

```bash
npx vite build
```

## 9. Known Limitations and Future Improvements

The editor currently uses a periodic autosave interval rather than saving immediately after every input change.

A first-time story creation request may require additional safeguards against duplicate creation if the server successfully creates the story but the client loses the response.

The media upload flow can also be improved further by handling component unmounting during an active upload and preventing stale asynchronous results from updating state after navigation.

Future enhancements may include richer formatting tools and additional media management features.

## 10. Maintenance Notes

When modifying the autosave behavior, preserve the approved 30-second interval and 500ms debounce unless requirements change.

When changing the draft PATCH endpoint, ensure that updates remain scoped by story ID and authenticated user ID and do not modify the title.

When modifying media uploads, maintain the existing retry behavior and temporary resource cleanup.

New behavior should be supported by component-level or API regression tests before merging.

## 11. Summary

The Week 6 editor improvements introduce more reliable autosave behavior, practical writing guidance, and recoverable media uploads.

This guide documents the updated components, their props and functions, the relevant API contracts, and the test coverage required to maintain these improvements.