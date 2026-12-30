# Week 7 Internship Reflection — Integration Testing

During Week 7, my main responsibility was to verify that the onboarding flow and Story Editor worked together correctly. Unlike previous weeks, when I focused more on implementing individual features, this week required me to test the interactions between different components and identify issues that might not appear during isolated unit testing.

I started by reviewing the existing Playwright tests and expanding the coverage for the onboarding process. One of the first problems I encountered was that the test could not load the onboarding page correctly. After investigating the component and the API requests, I realized that the mocked API setup did not include the onboarding progress endpoint. Adding the missing GET and PATCH handlers allowed the tests to run successfully.

I then implemented a test to verify that onboarding progress could be restored after refreshing the page. I also checked the media upload interface to ensure that one upload produced only one media card.

The most valuable part of this week was connecting the frontend tests to the real backend. I created integration tests that use the actual Express API and SQLite database to verify story creation and draft persistence. This helped me better understand the difference between testing a mocked interface and validating that information is actually saved.

After my first submission, I received feedback that the test coverage was still missing autosave and failure recovery scenarios. I addressed this by adding two more tests. The first uses Playwright's clock functionality to simulate the 30-second autosave interval, while the second simulates a failed PATCH request and verifies that the user's content is preserved and can be saved successfully after retrying.

Another challenge involved Playwright's element locators. I initially used a label that matched both the story textarea and the media upload input. I resolved the ambiguity by selecting the textbox using its exact accessible name.

The final validation included seven passing Playwright tests, 35 passing Jest tests, and a successful production build.

What worked particularly well was the combination of mocked UI dependencies and real persistence APIs. This made the tests reasonably fast while still providing meaningful backend verification. However, I also learned that successful tests do not guarantee complete coverage. Network interruptions, real onboarding persistence, and cross-user authorization still require additional testing.

If I approached this task again, I would create reusable test helpers earlier, design failure scenarios from the beginning, and keep a clearer separation between unit tests, mocked E2E tests, and real integration tests.

Overall, this week helped me improve my debugging skills and better understand the importance of reliable integration testing. I also learned how to document remaining technical risks so that other developers can make informed decisions about future work.