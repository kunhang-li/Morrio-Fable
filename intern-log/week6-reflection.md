# Week 6 — Development Reflection

This week, I worked on improving the Morrio Fable Story Editor across three areas: autosave reliability, writing guidance, and media attachment UX.

The most successful part was improving draft persistence. I updated the backend PATCH endpoint to save only `draft_content`, preventing unintended title changes. On the frontend, I maintained the approved 30-second autosave interval and 500ms debounce while improving the accuracy of save status feedback.

I also implemented writing guidance with practical prompts and a live word counter, followed by media upload improvements that allow users to retry failed uploads without selecting the same file again.

One challenge was writing reliable React component tests. I initially encountered issues with Jest's test environment and fake timers. The autosave test also required improvements to avoid unnecessary component remounting and unreliable asynchronous waiting. These problems helped me better understand the relationship between React lifecycle behavior and asynchronous testing.

Another important lesson was the value of code review. My initial implementation focused heavily on P0, which left other parts of the task incomplete. Reviewer feedback helped me identify the missing P1 and P2 scope and improve the actual code instead of only expanding the documentation.

If I approached this task again, I would define component-level acceptance tests for all three priorities before implementation. I would also separate feature development, testing, and documentation into smaller commits to make changes easier to review.

Overall, this week strengthened my understanding of React state management, API design, asynchronous testing, and maintaining reliable user-facing features.