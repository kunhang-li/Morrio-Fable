# Week 5 — Internship Reflection

This week, I focused on researching and auditing the existing Story Editor. Compared with Week 4, which involved implementing onboarding persistence, Week 5 helped me understand how user feedback and engagement data can guide technical decisions.

The research revealed three major concerns. First, 14% of editing sessions experience save failures, and 80% of affected users never return. Second, 58% of users who open the editor never save a story. Third, users reported that the interface feels cluttered when they first open it. Based on these findings, I prioritized save reliability, writing guidance, and interface simplification.

During the component audit, I examined `StoryEditor.jsx`, `MediaTimeline.jsx`, and the backend story routes. I found that the editor already includes autosave logic, but it checks for unsaved changes on a 30-second interval. This creates a potential delay before a save attempt. I also identified accessibility improvements, including better input labels and clearer error announcements.

One important lesson was that existing functionality should not be replaced unnecessarily. Instead of rewriting the entire editor, I created two reusable components: `EditorSaveStatus` and `EditorWritingGuidance`. These components improve separation of responsibilities while preserving the existing story-saving logic.

I also learned to distinguish code-based observations from actual performance measurements. Reading an autosave interval tells me how the code is scheduled, but it does not prove that rendering performance is slow. React profiling would provide stronger evidence.

Another challenge was communicating the implementation clearly during review. Although the components were committed and merged through PR #9, the initial submission did not make the code evidence easy to find. This taught me to include direct links to Pull Requests and modified files in future submissions.

If I repeated this task, I would establish performance measurements earlier, document changes alongside implementation, and keep each task's deliverables clearly separated.

Overall, Week 5 helped me develop a more systematic approach to identifying problems, evaluating trade-offs, and preparing maintainable frontend improvements.