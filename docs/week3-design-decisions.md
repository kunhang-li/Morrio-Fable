# Week 3 — Onboarding Flow Design Decision Log

**Project:** Morrio Fable  
**Scope:** Week 3 — Onboarding UX Research, Frontend Scaffolding & API Design  
**Status:** Draft — Pending Lena and Omar Design Review

## 1. Overview

This document records the main design decisions made during Week 3 onboarding research and frontend scaffolding.

The goal is to improve week-one retention by helping users reach their first saved story with minimal friction.

The decisions are based on Priya's onboarding drop-off data, Lena's feature acceptance criteria, and UX discussions with Omar.

The document also identifies unresolved questions requiring review and approval.

---

## 2. Decision 1 — Inline Guidance Before Step 4

**Decision:** Display expectation-setting guidance directly above Step 4.

**Status:** Recommended — Omar supports; final approval pending.

### Rationale

Priya's research identified Step 4 as the largest abandonment point:

- 61% of users entering Step 4 abandon it.
- 73% of Step 4 drop-offs never begin typing.
- Average time before abandonment is 4.2 minutes.

The current prompt is:

"What does home mean to you?"

This question may feel too open-ended for first-time users.

To reduce perceived effort, I recommend displaying:

> Your story starts small. You don't need to write a full story right now. A sentence or two is enough to begin. There are no perfect answers—just share what comes to mind. You can add more details later.

### Alternatives Considered

**Option A — Inline Guidance (Recommended)**

Display the message immediately above Step 4.

Advantages:
- No additional clicks.
- Guidance appears when users need it.
- Minimal changes to the existing onboarding flow.

**Option B — Separate Transition Screen**

Display the guidance on a dedicated screen before Step 4.

Disadvantages:
- Adds another navigation step.
- Requires additional transition state.
- May introduce unnecessary friction.

### Decision Needed — Lena and Omar

Confirm whether inline guidance should be the approved presentation for Step 4.

---

## 3. Decision 2 — Separate Onboarding Guidance from PromptCard

**Decision:** Keep onboarding guidance in `OnboardingFlow.jsx` through a separate `OnboardingGuidance.jsx` component.

**Status:** Implemented in the frontend scaffold; architectural review pending.

### Rationale

`OnboardingFlow.jsx` is responsible for controlling the onboarding sequence.

`PromptCard.jsx` is responsible for presenting prompts and handling user responses.

Placing onboarding-specific guidance inside `PromptCard.jsx` would mix flow-level UX responsibilities with prompt input behavior.

Separating the components improves maintainability and makes future changes easier to test.

### Alternatives Considered

- Embed the guidance directly inside `PromptCard.jsx`.
- Keep the guidance as a separate component managed by `OnboardingFlow.jsx`.

The second option was selected to preserve separation of concerns.

### Decision Needed — Lena and Omar

Confirm that the component responsibility boundaries are appropriate for future onboarding development.

---

## 4. Decision 3 — Derive Progress from Existing Hook State

**Decision:** Calculate and display onboarding progress using the existing `useStoryProgress` hook.

**Status:** Implemented in the frontend scaffold.

### Rationale

Lena provided the following acceptance criteria:

- No additional network requests for progress state.
- Smooth step transitions.
- Progress derived from existing hook state.

The existing hook already manages:

- `currentStep`
- `completed`
- `advance()`
- `reset()`
- `progressPercent`

The completion percentage is calculated locally:

```javascript
const progressPercent =
  total > 0
    ? Math.round((completed.length / total) * 100)
    : 0;
```

The progress indicator receives this value as a prop.

This avoids duplicate state and unnecessary backend requests.

### Alternatives Considered

**Option A — Local Hook State (Selected)**

Calculate progress using the existing hook.

**Option B — Server-Calculated Progress**

Request progress values from the backend after each step.

Option B was rejected for visual progress because it introduces unnecessary network dependencies.

### Decision Needed — Lena and Omar

Confirm that local hook state remains the single source of truth for visible progress.

---

## 5. Decision 4 — Extract a Reusable Progress Component

**Decision:** Create `OnboardingProgress.jsx` as a separate presentation component.

**Status:** Implemented in the frontend scaffold.

### Rationale

Previously, progress visualization was embedded directly inside `OnboardingFlow.jsx`.

Separating it provides:

- Clearer component responsibilities.
- Easier visual changes.
- Reusable progress presentation.
- Reduced complexity in the main onboarding coordinator.

The component receives current step, total steps, and completion percentage through props.

It does not maintain a separate progress state or make API requests.

### Alternatives Considered

- Keep progress markup inside `OnboardingFlow.jsx`.
- Extract a reusable presentation component.

The second option was selected for maintainability.

---

## 6. Decision 5 — Separate Progress Display from Persistence

**Decision:** Keep visual progress local while documenting a separate API for future persistence.

**Status:** API contract proposed; backend implementation pending.

### Rationale

Progress visualization should remain responsive and should not require additional network requests.

However, cross-session progress restoration may eventually require server-side persistence.

The proposed endpoints are:

- `GET /api/onboarding/progress`
- `PATCH /api/onboarding/progress`

These are documented in the onboarding API contract.

The endpoints have not yet been implemented.

### Alternatives Considered

**Option A — Local-Only Progress**

Simpler, but does not automatically restore progress across sessions.

**Option B — Separate Persistence API**

Supports cross-session restoration while allowing the frontend to continue calculating visual progress locally.

Option B is proposed for future implementation.

### Decision Needed — Lena and Omar

Confirm whether the progress persistence API should be implemented in the next development phase.

Confirm whether an initial progress-restoration request is permitted under the no-additional-progress-requests acceptance criterion.

---

## 7. Decision 6 — Preserve the Existing Four-Step Onboarding Flow

**Decision:** Preserve the existing four-step sequence during scaffolding rather than restructuring all prompts.

**Status:** Implemented in the current scaffold.

### Rationale

The current onboarding prompts are:

1. What is your earliest memory?
2. Describe a moment that changed you.
3. Who has influenced you most?
4. What does home mean to you?

Priya's reported abandonment rates are 8%, 11%, 19%, and 61%, respectively.

Step 3 and Step 4 require further investigation, but the available evidence does not establish that changing the overall sequence would improve retention.

Maintaining the current sequence reduces implementation risk while allowing targeted improvements.

### Open Question — Lena and Omar

Should the Step 3 wording be revised to reduce potential decision pressure?

One proposed alternative is:

"Who is someone who has influenced your life?"

This wording change has not been approved.

---

## 8. Technical Risks and Limitations

### Risk 1 — Guidance Bound to the Final Step

The current scaffold identifies Step 4 using the final-step condition:

```javascript
const isFinalStep = currentStep === prompts.length - 1;
```

This works for the existing four-step sequence.

However, if additional steps are introduced, the guidance may appear on a different step.

**Proposed follow-up:** Consider associating guidance with a stable prompt identifier rather than the final-step position.

### Risk 2 — Progress Persistence Is Not Yet Implemented

The documented persistence endpoints are proposals only.

The current frontend progress state does not automatically provide cross-session restoration.

### Risk 3 — Unverified User Behavior Hypotheses

Step 3 decision pressure and Step 4 writing uncertainty are plausible explanations, but their causes have not been experimentally established.

Additional user feedback or interaction data would be needed to confirm them.

---

## 9. Open Decisions for Lena and Omar

| ID | Decision Needed | Recommendation | Status |
|---|---|---|---|
| D1 | Approve Step 4 guidance placement | Inline above prompt | Pending final review |
| D2 | Confirm component responsibility boundaries | Keep guidance outside PromptCard | Pending review |
| D3 | Confirm local progress calculation | Existing useStoryProgress hook | Pending review |
| D4 | Approve progress persistence API direction | Separate UI progress and persistence | Pending review |
| D5 | Decide whether Step 3 wording should change | Review possible simplification | Pending evidence |
| D6 | Decide how Step 4 guidance should be identified if the flow grows | Stable prompt identifier | Pending review |

## 10. Conclusion

The Week 3 onboarding scaffolding prioritizes maintainable component design and reduced user friction.

The major decisions include keeping onboarding guidance inline above Step 4, separating guidance from prompt input, deriving progress from existing hook state, and documenting persistence independently from visual progress.

These choices align with the product goal of helping users reach their first saved story quickly while respecting the current feature acceptance criteria.

Final approval of the outstanding design decisions is requested from Lena and Omar during the design review.