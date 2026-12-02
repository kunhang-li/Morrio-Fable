# Week 3 — Onboarding UX Research & Requirements Gathering

**Project:** Morrio Fable — Onboarding Flow Improvement  
**Deliverable:** Research Findings, User Pain Points, Requirements, and Proposed Flow Changes  
**Status:** Research Draft for Review

---

## 1. Executive Summary

The purpose of this research is to identify friction in Morrio Fable's existing onboarding experience and recommend improvements that help new users successfully save their first story.

According to Lena, the primary product goal is improving week-one retention. Reaching the first saved story is an important milestone associated with stronger retention.

Research conducted with Priya identifies two significant friction points:

- Step 3 has a 19% abandonment rate.
- Step 4 has a 61% abandonment rate.

Step 4 represents the most serious problem. Among users who abandon that step, 73% never begin typing, suggesting that difficulty starting may be a major source of friction.

The primary recommendation is to introduce clear, inline expectation-setting guidance above Step 4 without adding additional onboarding screens or modifying the Story Editor.

## 2. Current Onboarding Experience

I reviewed `server/db/seed.js` to identify the existing onboarding prompts.

| Step | Current Prompt | Drop-off Rate |
|---|---|---|
| Step 1 | What is your earliest memory? | 8% |
| Step 2 | Describe a moment that changed you. | 11% |
| Step 3 | Who has influenced you most? | 19% |
| Step 4 | What does home mean to you? | 61% |

Priya confirmed that all drop-off rates are relative to users entering each individual step, rather than the total number of users who started onboarding.

The abandonment rate increases throughout the flow, with Step 3 showing the second-highest rate and Step 4 showing the highest.

Average dwell times for Steps 1–3 are not finalized.

## 3. Research Findings and User Pain Points

### 3.1 Step 4 — Difficulty Starting

**Observed findings from Priya:**

- 61% of users entering Step 4 abandon it.
- Users who abandon Step 4 spend an average of 4.2 minutes there.
- 73% of Step 4 drop-offs never type a character.
- 27% type something but delete it before leaving.

**Hypothesis:**

The prompt "What does home mean to you?" may create uncertainty because users are not told how detailed or personal their response should be.

The first group may struggle with starting, while the second group may experience uncertainty about the quality or appropriateness of their response.

These explanations are hypotheses, not confirmed causes.

**User need:**

Users need a clear understanding of what is expected before beginning their first story.

### 3.2 Step 3 — Decision Pressure

Step 3 asks:

"Who has influenced you most?"

Its abandonment rate is 19%, making it the second-largest friction point.

**Hypothesis:**

The word "most" may create decision pressure. Users may have difficulty choosing one person from multiple meaningful influences.

Because the question involves personal relationships, some users may also find it emotionally demanding.

**Research limitation:**

Priya confirmed that granular interaction data for Step 3 is unavailable. Its average dwell time is also pending.

Therefore, the exact cause of abandonment remains unverified.

**User need:**

Users should understand that onboarding responses do not need to be perfect or exhaustive.

### 3.3 Overall Onboarding Friction

The current questions require users to recall personal memories, reflect on life-changing experiences, identify influential people, and describe the meaning of home.

These topics may require substantial reflection from new users.

The onboarding experience should therefore emphasize clarity, manageable effort, and continuous progress toward the first saved story.

## 4. Stakeholder Research and Review Summaries

### 4.1 Priya — Data Analysis Review

I discussed the onboarding funnel and abandonment behavior with Priya.

**Key findings:**

- Step 1 abandonment: 8%.
- Step 2 abandonment: 11%.
- Step 3 abandonment: 19%.
- Step 4 abandonment: 61%.
- Average time before Step 4 abandonment: 4.2 minutes.
- Among Step 4 drop-offs, 73% never type and 27% delete their responses before leaving.

Priya confirmed that the percentages use step-level entry populations as their denominators.

She also confirmed that granular Step 3 interaction data and average dwell times for Steps 1–3 are not currently finalized or available.

**Research implication:**

Step 4 should receive the highest priority, with Step 3 documented as a secondary friction point.

Both problems require further validation before assigning definitive causes.

### 4.2 Omar — UX and Technical Design Review

I discussed the current Step 4 wording and potential onboarding improvements with Omar.

We focused on helping users understand the writing task before they encounter the final prompt.

**Discussion outcomes:**

- Prioritize reducing the perceived effort of beginning a response.
- Provide expectation-setting guidance before writing begins.
- Keep onboarding guidance separate from editor-specific features.
- Prefer inline guidance above Step 4 instead of a separate transition screen.
- Preserve clear separation between onboarding flow control and prompt response handling.

Omar expressed support for inline guidance because it avoids additional navigation and aligns with the objective of reducing friction.

**Decision status:**

Inline guidance is the recommended approach, pending final confirmation during the design review with Lena and Omar.

### 4.3 Lena — Product Goals and Requirements Review

Lena clarified the primary business objective:

Improve week-one retention by helping users reach their first saved story quickly.

Lena also provided three technical acceptance criteria:

1. No additional network requests for onboarding progress state.
2. Smooth transitions between onboarding steps.
3. Progress must be derivable from existing hook state.

These constraints establish the boundaries for the onboarding design and future implementation.

## 5. Competitor UX Audit

This section is a desk-based review of publicly documented product behavior, rather than a hands-on usability test.

### 5.1 Duolingo — Early Value and Progress Visibility

**Observed design pattern:**

Duolingo emphasizes helping new users experience learning value early. Its onboarding approach has included allowing users to complete a lesson before requiring account creation.

Its product design also emphasizes clear progression and manageable learning activities.

**Strengths:**

- Encourages users to experience value early.
- Breaks participation into manageable interactions.
- Reinforces progression through visible feedback.

**Application to Morrio Fable:**

Morrio Fable should help users reach their first meaningful result—a saved story—without unnecessary setup friction.

The existing onboarding progress indicator should remain clear and responsive.

**Limitation:**

Language-learning exercises are more structured than personal storytelling. Morrio Fable should not make personal responses overly restrictive.

### 5.2 Notion — Structured Starting Points

**Observed design pattern:**

Notion offers templates that help users create useful content without starting from an entirely blank page.

Its onboarding-related template selection can reflect information users provide during setup.

**Strengths:**

- Reduces uncertainty about how to begin.
- Provides a useful starting structure.
- Helps users see what a completed result could look like.

**Application to Morrio Fable:**

The general principle is to reduce uncertainty before the first content-creation task.

For Week 3, this supports concise onboarding guidance explaining what users are expected to write.

More advanced writing templates or story starters should remain part of later Story Editor work.

**Limitation:**

Too many template choices could introduce additional decision pressure.

### 5.3 Day One — Guided Personal Writing

**Observed design pattern:**

Day One provides writing prompts to help people begin journal entries.

Its prompt features offer topics that users can select when they need help finding something to write about.

**Strengths:**

- Provides direction for personal writing.
- Helps reduce uncertainty about writing topics.
- Supports users who may have difficulty starting from a blank page.

**Application to Morrio Fable:**

Personal writing tasks benefit from clear, supportive language.

For Week 3, Morrio Fable should clarify that users can begin with a short response rather than requiring a complete story immediately.

**Limitation:**

Adding new prompt libraries or interactive writing assistance would expand beyond the current onboarding scaffolding scope.

### 5.4 Competitor Audit Conclusion

The competitor review suggests three design principles relevant to Morrio Fable:

1. Help users experience meaningful value early.
2. Make the first content-creation action feel manageable.
3. Provide visible progress and clear expectations without unnecessary steps.

These principles support the proposed onboarding guidance while respecting the existing component boundaries.

**Public research sources:**

- Duolingo — https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker/
- Notion — https://www.notion.com/help/start-with-a-template
- Day One — https://dayoneapp.com/guides/tips-and-tutorials/daily-writing-prompts/

## 6. Proposed Onboarding Flow Changes

### 6.1 Primary Recommendation — Inline Guidance Before Step 4

Maintain the existing four-step onboarding sequence.

Before the Step 4 prompt, display the following message directly above it:

**Your story starts small.**

"You don't need to write a full story right now. A sentence or two is enough to begin. There are no perfect answers—just share what comes to mind. You can add more details later."

This copy should be checked against the application's actual ability to let users revise their stories later.

**Expected benefit:**

The guidance may reduce perceived effort and clarify expectations before users begin writing.

**Why inline placement is preferred:**

- No additional onboarding screen.
- No extra navigation click.
- Guidance remains visible beside the relevant prompt.
- Minimal disruption to the existing user flow.

### 6.2 Secondary Recommendation — Review Step 3 Wording

The current wording:

"Who has influenced you most?"

may unintentionally introduce decision pressure.

A possible future alternative is:

"Who is someone who has influenced your life?"

This removes the requirement to identify a single most influential person.

The alternative is a proposal for review, not an approved change.

### 6.3 Progress and Transitions

Maintain a clear progress indicator throughout the four-step sequence.

Progress must be derived from existing hook state without additional network requests.

Step transitions should be smooth and should not introduce unnecessary intermediate screens.

## 7. Functional and Technical Requirements

| ID | Requirement | Priority |
|---|---|---|
| R1 | Preserve the existing four-step onboarding sequence unless changes are approved | High |
| R2 | Display clear guidance directly above Step 4 | High |
| R3 | Derive progress from existing onboarding hook state | High |
| R4 | Avoid additional network requests for progress state | High |
| R5 | Maintain smooth step transitions | High |
| R6 | Keep onboarding guidance separate from PromptCard responsibilities | High |
| R7 | Review the potential decision pressure in Step 3 wording | Medium |
| R8 | Support progression toward the first saved story | High |

### Proposed Component Responsibilities

**OnboardingFlow.jsx**

Responsible for onboarding progression, current-step presentation, and conditional display of onboarding guidance.

**useStoryProgress.js**

Responsible for managing existing progression state from which progress can be calculated.

**PromptCard.jsx**

Responsible for displaying the current prompt and handling user responses.

The proposed approach should not require a major component restructuring, subject to implementation review.

## 8. Success Metrics

### Primary Business Metric

**Week-One Retention Rate**

Measures whether users return during the first week, using the product team's agreed retention definition.

### Primary Onboarding Conversion Metric

**First Story Save Rate**

Measures the percentage of users who successfully save their first story after entering onboarding.

### Supporting Metrics

- Step 3 completion rate.
- Step 4 completion rate.
- First-input rate.
- Time to first saved story.
- Post-Step-4 abandonment rate.

Success should not be measured solely by whether users begin typing.

Improvements should lead to more users successfully saving stories without simply shifting abandonment to a later point.

## 9. Research Gaps

The following information remains unavailable:

- Average dwell times for Steps 1–3.
- Granular Step 3 interaction data.
- Confirmed causal explanations for Step 3 and Step 4 abandonment.
- Baseline first-story save rate.
- Experiment sample-size requirements.

These gaps will remain documented rather than delaying the current requirements deliverable.

## 10. Design Decisions Requiring Review

**Decision 1: Step 4 Guidance Placement**

Recommendation: Inline guidance directly above Step 4.

Rationale: Reduces perceived effort without introducing extra screens or navigation.

Status: Omar supports the recommendation; final confirmation pending.

**Decision 2: Step 3 Prompt Wording**

Recommendation: Review whether "most" introduces unnecessary decision pressure.

Status: Hypothesis documented; wording change not yet approved.

**Decision 3: Component Separation**

Recommendation: Keep onboarding guidance in `OnboardingFlow.jsx` rather than `PromptCard.jsx`.

Rationale: Maintains clear responsibility boundaries.

Status: Proposed for technical design review.

## 11. Implementation and Validation Plan

The following plan separates research from future implementation:

**Week 3 Research and Design**

- Document the existing onboarding funnel.
- Identify primary and secondary friction points.
- Review competitor patterns.
- Define product and technical requirements.
- Prepare recommendations for design review.

**Onboarding Scaffolding**

- Maintain progress using existing hook state.
- Keep transitions smooth.
- Add approved guidance without unnecessary new screens.
- Verify that existing prompts continue to function correctly.

**Design Review**

- Present the inline placement recommendation.
- Review the Step 3 wording hypothesis.
- Confirm component responsibilities.
- Record final design approvals and remaining decisions.

**Future Evaluation**

- Establish baseline first-story save and retention metrics.
- Evaluate whether onboarding changes improve completion.
- Consider controlled experiments once measurement requirements are defined.

## 12. Conclusion

The current onboarding flow contains two significant friction points: Step 3 at 19% abandonment and Step 4 at 61%.

The available research indicates that Step 4 is the highest-priority issue, especially because 73% of abandoning users never begin typing.

The recommended initial improvement is to reduce perceived effort through short, inline guidance above the final onboarding prompt.

This recommendation is supported by Priya's behavioral findings, Omar's UX feedback, Lena's product requirements, and relevant competitor design patterns.

The proposed changes aim to move users toward their first saved story more efficiently while preserving smooth transitions, existing progress state, and clear component responsibilities.

This document provides the research foundation for the remaining Week 3 onboarding design and review work.