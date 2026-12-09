# Week 4 — Development Journal

## Task: Onboarding Flow — Full Implementation

### 1. Development Summary

This week, I worked on implementing the complete onboarding flow, building on the frontend scaffolding and API design from Week 3.

The main objective was to connect the React frontend with backend persistence so that users could leave onboarding and resume their progress when returning.

Omar approved two endpoints:

- `GET /api/onboarding/progress`
- `PATCH /api/onboarding/progress`

He also identified Step 4 resume behavior as a critical acceptance criterion.

### 2. Implementation

**Backend Development**

I added an `onboarding_progress` table in SQLite to store each user's current step, completed steps, and last update time.

I implemented two API endpoints:

- `GET /api/onboarding/progress` retrieves saved onboarding progress.
- `PATCH /api/onboarding/progress` validates and saves updated progress.

The PATCH endpoint checks that step numbers are valid, completed steps follow the correct sequence, and outdated updates do not overwrite newer progress.

**Frontend Development**

I updated the following files:

- `useStoryProgress.js` — Added the `restore()` function to restore saved progress.
- `OnboardingFlow.jsx` — Connected the frontend to the GET and PATCH endpoints.
- `PromptCard.jsx` — Improved asynchronous saving and error handling.

The progress indicator continues to calculate its percentage from the existing React hook without making extra requests for visual updates.

### 3. Problems and Solutions

**Problem 1: Onboarding Started at Step 4**

During testing, I noticed that onboarding immediately displayed Step 4 instead of Step 1.

After checking the database, I found that progress from an earlier API test had already been saved.

**Solution:** I cleared the test user's onboarding progress and verified that a new session started at Step 1.

**Problem 2: Restoring Progress Correctly**

The frontend originally loaded saved progress but did not actually apply it to the React state.

**Solution:** I added a `restore()` function and called it during onboarding initialization after retrieving the saved progress.

**Problem 3: Asynchronous Progress Saving**

Story submission and onboarding progress persistence require separate asynchronous operations.

**Solution:** I updated the submission flow to wait for the progress update before clearing the response, improving error handling when a request fails.

### 4. Testing and Validation

I manually tested the onboarding flow:

1. Started onboarding from Step 1.
2. Completed Steps 1–3.
3. Reached Step 4.
4. Refreshed the browser.
5. Confirmed that the application restored Step 4.
6. Verified that previously completed steps remained saved.

This confirmed the main Step 4 resume behavior required by Omar.

### 5. Git and Version Control

After completing the implementation, I committed the changes and pushed them to GitHub.

During the push process, I encountered a non-fast-forward error because the remote `main` branch contained newer commits.

I resolved this by pulling the remote changes, allowing Git to merge them, and then pushing the updated branch successfully.

### 6. Remaining Work

The following areas still need final verification:

- Preventing duplicate Story creation if a Story POST succeeds but progress PATCH fails.
- Handling the completed state after the final onboarding step.
- Confirming whether partially entered Step 4 text must be restored.
- Completing automated regression tests and formal code review.

### 7. What I Learned

This task helped me understand how frontend state management interacts with backend persistence.

I learned that restoring application state is more complex than simply storing data because the frontend must initialize correctly and handle asynchronous requests.

I also gained practical experience debugging SQLite state, integrating REST APIs, and resolving Git synchronization issues.

The most important lesson was that a feature must work not only during its initial use, but also when users leave, refresh, or return later.