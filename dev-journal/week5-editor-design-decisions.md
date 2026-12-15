# Week 5 — Story Editor Design Decision Log

## 1. Overview

This document summarizes the design decisions and trade-offs identified during the Week 5 Story Editor research and component audit.

The goal is to improve save reliability, reduce writing friction, and simplify the editor without unnecessarily rewriting existing functionality.

## 2. Decision 1 — Prioritize Save Reliability

**Priority:** P0

**Evidence:**
- 14% of editing sessions experience save failures.
- 80% of affected users never return.

**Decision:** Prioritize reliable autosaving, clearer save feedback, and recovery mechanisms.

**Alternatives Considered:**
- Keep the existing 30-second save interval.
- Move toward a shorter debounce-based saving strategy.
- Add retry and recovery mechanisms.

**Trade-offs:**

More frequent saving can reduce the risk of losing work but increases network requests and backend activity.

A longer save interval reduces requests but leaves a larger window of unsaved changes.

**Current Status:** `EditorSaveStatus` scaffolding completed. Autosave scheduling improvements remain future implementation work.

## 3. Decision 2 — Add Lightweight Writing Guidance

**Priority:** P1

**Evidence:**
- 58% of editor users never save a story.
- Users report uncertainty about how much to write.

**Decision:** Introduce short writing guidance directly within the editor.

**Alternatives Considered:**
- A separate onboarding tutorial.
- A modal with writing instructions.
- Inline guidance near the writing area.

**Trade-offs:**

Inline guidance is simple and does not interrupt writing, but it adds visible content to an already cluttered interface.

**Current Status:** `EditorWritingGuidance` component created and integrated.

## 4. Decision 3 — Separate Save Status from StoryEditor

**Priority:** P1

**Decision:** Move save-status presentation into a reusable component.

**Rationale:**

`StoryEditor.jsx` already manages editing state, story creation, autosaving, and error handling. Separating UI presentation makes the component easier to maintain.

**Trade-offs:**

Adding another component introduces a small amount of structural complexity, but improves separation of responsibilities.

**Current Status:** `EditorSaveStatus.jsx` created and integrated.

## 5. Decision 4 — Improve Accessibility Without Rewriting the Editor

**Priority:** P1

**Decision:** Add associated input labels and accessible status messages while preserving the existing editor architecture.

**Changes:**
- Labels for story title and content.
- Accessible media upload label.
- Error announcements using `role="alert"`.
- Save-status announcements.

**Trade-offs:**

Incremental changes reduce implementation risk, but a more comprehensive accessibility audit is still needed.

**Current Status:** Initial accessibility improvements implemented.

## 6. Decision 5 — Defer Major Editor Layout Redesign

**Priority:** P2

**Evidence:** Omar reported that users find the editor cluttered on first open.

**Decision:** Avoid a complete layout redesign during the initial scaffolding task.

**Rationale:**

Save reliability has stronger immediate retention evidence. Major layout changes should be designed and tested separately.

**Trade-offs:**

This preserves the existing architecture and reduces regression risk, but does not immediately eliminate all interface clutter.

## 7. Open Questions and Future Work

- What autosave timing provides the best balance between reliability and request volume?
- How should unsaved work be recovered after a browser crash?
- How can duplicate story creation be prevented during failed save retries?
- Which editor controls should be hidden or simplified initially?
- What do React Profiler measurements reveal about rendering performance?

## 8. Validation and References

The existing Story Editor scaffolding passed the Vite production build.

React rendering performance measurements remain outstanding. The 30-second autosave interval and 500ms editing-settle delay are code-derived values, not profiling results.

Related work:

- Week 5 Story Editor Research
- Week 5 Component Audit
- PR #9: https://github.com/kunhang-li/Morrio-Fable/pull/9

## 9. Conclusion

The Week 5 audit supports an incremental improvement strategy.

Save reliability remains the highest priority, followed by writing guidance and interface simplification.

The current scaffolding establishes reusable components without introducing unnecessary changes to existing backend and autosave behavior.