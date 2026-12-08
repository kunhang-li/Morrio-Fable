# Week 4 — Onboarding Implementation Plan

**Project:** Morrio Fable  
**Objective:** Implement and validate the redesigned onboarding experience.  
**Status:** Draft — Pending Omar's final requirements confirmation.

## 1. Implementation Goals

The primary objective is to improve onboarding completion and support the product goal of increasing week-one retention through successful first-story creation.

The implementation must preserve the existing four-step onboarding flow while addressing progress tracking, persistence, transitions, and reliability.

## 2. Prioritized Implementation Checklist

### P0 — Critical

- [ ] Verify existing four-step onboarding progression and completion behavior.
- [ ] Confirm the approved progress persistence API requirements with Omar.
- [ ] Implement approved onboarding progress persistence endpoints if required.
- [ ] Keep visible progress derived from `useStoryProgress` without additional progress-rendering API requests.
- [ ] Ensure story-saving failures do not incorrectly advance onboarding.

### P1 — Important

- [ ] Verify inline guidance appears above the intended Step 4 prompt.
- [ ] Verify smooth transitions and correct progress percentage updates.
- [ ] Add tests for step progression and final-step completion.
- [ ] Test API validation, authentication, and persistence failure handling.

### P2 — Polish

- [ ] Review accessibility of the progress indicator.
- [ ] Improve loading, error, and empty states where necessary.
- [ ] Run a complete onboarding walkthrough.

## 3. Existing Components

The Week 3 scaffold already includes:

- `OnboardingFlow.jsx` — Flow coordination.
- `OnboardingProgress.jsx` — Progress visualization.
- `OnboardingGuidance.jsx` — Step 4 guidance.
- `PromptCard.jsx` — Prompt responses and story creation.
- `useStoryProgress.js` — Local progression state.

These components should be extended and verified rather than recreated.

## 4. Key Technical Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Progress state becomes inconsistent after refresh | Incorrect onboarding step | Define and test restoration behavior |
| Extra requests are introduced for progress rendering | Violates acceptance criteria | Keep UI progress derived locally |
| Story POST fails but the flow advances | User loses work | Validate successful response before advancing |
| Step 4 guidance is tied only to the final array index | Wrong placement if steps change | Consider a stable prompt identifier |
| SQLite test data is missing | API tests fail | Use reproducible test database initialization |

## 5. Proposed Testing Strategy

- Jest/Supertest for backend API requests.
- Component or end-to-end tests for onboarding progression.
- Validation of progress display and final-step completion.
- Failure-case tests for story creation and progress persistence.
- Manual browser walkthrough of all four prompts.

## 6. Open Requirements for Omar

**Decision Needed 1:** Are the proposed GET and PATCH onboarding progress endpoints approved for implementation?

**Decision Needed 2:** What persistence behavior is expected after refresh, logout, or an interrupted onboarding session?

**Decision Needed 3:** Should Week 4 include any additional onboarding UX changes beyond the existing scaffold?

## 7. Deliverables

- Working onboarding implementation based on approved requirements.
- Updated frontend and backend code as needed.
- Automated and manual test evidence.
- Prioritized implementation checklist.
- Git commits and a Pull Request for review.

## 8. Implementation Order

1. Confirm requirements with Omar.
2. Verify existing components and identify implementation gaps.
3. Implement critical progress and save-reliability behavior.
4. Add automated tests.
5. Complete manual onboarding validation.
6. Submit changes for code review.