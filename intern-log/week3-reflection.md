# Week 3 Reflection — Morrio Fable Internship

During Week 3 of my Morrio Fable internship, my work shifted from fixing existing bugs to understanding and designing improvements for the onboarding experience. Compared with the previous two weeks, I spent more time thinking about how technical decisions relate to user behavior and product requirements.

One of the most interesting parts of this week was reviewing onboarding drop-off data with Priya. I learned that Step 4 had a 61% abandonment rate, and 73% of users who abandoned that step never started typing. Initially, I thought the solution would mainly involve improving the Story Editor. However, after discussing the problem with Omar and Lena, I realized that the first priority should be reducing uncertainty before users begin writing. This changed how I approached the design. Instead of adding complicated editor functionality, I focused on providing clear guidance within the existing onboarding flow.

Another important experience was working with React component structure. The project already had an onboarding flow and a progress hook, so I did not need to rebuild the feature from scratch. I separated progress visualization and onboarding guidance into reusable components while keeping the existing hook responsible for progress state. This helped me understand how separation of concerns can improve maintainability without unnecessarily increasing complexity.

The biggest technical challenge was debugging the local SQLite database. When I first ran the project, the onboarding page showed no available prompts, and several API tests returned HTTP 500 errors. I initially needed to determine whether this was caused by the frontend, API routes, or database. After investigating the database implementation, I discovered that the schema had not been initialized and the required test data was missing. Fixing the database setup helped me understand the difference between opening a database, creating tables, and inserting records.

I also learned that completing the code is not enough if reviewers cannot easily find the deliverables. The code review feedback emphasized the importance of clear documentation, separate commits, and accurate Git references. I had to organize the requirements document, API contract, and design decision log so each could be reviewed independently.

If I could repeat this week, I would create the documentation earlier, confirm the database setup before testing, and organize Git commits around individual deliverables from the beginning.

Overall, Week 3 helped me improve not only my React and backend debugging skills, but also my understanding of product-driven development, technical communication, and professional code review workflows.