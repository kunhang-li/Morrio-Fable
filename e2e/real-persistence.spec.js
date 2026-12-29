const { test, expect } = require('@playwright/test');
const prompts = Array.from({ length: 4 }, (_, i) => ({
  id: i + 1,
  text: `Test prompt ${i + 1}`,
  order_index: i + 1
}));

async function mockOnboardingOnly(page) {
  let currentStep = 0;
  let completedSteps = [];

  await page.route('**/api/prompts', route =>
    route.fulfill({
      status: 200,
      json: prompts
    })
  );

  await page.route('**/api/onboarding/progress', route => {
    const method = route.request().method();

    if (method === 'GET') {
      return route.fulfill({
        status: 200,
        json: {
          current_step: currentStep,
          completed_steps: completedSteps
        }
      });
    }

    if (method === 'PATCH') {
      const data = route.request().postDataJSON();
      currentStep = data.current_step;
      completedSteps = data.completed_steps;
      return route.fulfill({
        status: 200,
        json: {
          current_step: currentStep,
          completed_steps: completedSteps
        }
      });
    }
    return route.fulfill({ status: 405 });
  });
}

test('E2E-03 creates and retrieves a story through real APIs', async ({page}) => {
  await mockOnboardingOnly(page);
  await page.goto('/');

  for (let step = 1; step <= 4; step++) {
    await expect(page.getByText(`Step ${step} of 4`, { exact: true })).toBeVisible();
    await page.locator('textarea').first().fill(`Integration answer ${step}`);

    await page.getByRole('button', {
      name: step === 4 ? 'Finish' : 'Next',
      exact: true
    }).click();
  }
  await expect(page.getByRole('heading', { name: 'Story Editor' })).toBeVisible();

  const title = `Week 7 Integration ${Date.now()}`;
  const content = 'This is a story saved through the real API.';
  await page.getByLabel('Story title').fill(title);
  await page.getByLabel('Your story').fill(content);
  const responsePromise = page.waitForResponse(response => {
    const request = response.request();
    return request.method() === 'POST' &&
      new URL(response.url()).pathname === '/api/stories' &&
      request.postDataJSON()?.title === title;
  });

  await page.getByRole('button', {name: 'Save', exact: true}).click();

  const response = await responsePromise;
  expect(response.status()).toBe(201);
  const created = await response.json();
  expect(created.id).toBeTruthy();
  expect(created.title).toBe(title);
  expect(created.content).toBe(content);

  const getResponse = await page.request.get(
    `/api/stories/${created.id}`,{
      headers: {
        'x-user-id': '1'
      }
    }
  );

  expect(getResponse.status()).toBe(200);
  const saved = await getResponse.json();
  expect(saved.id).toBe(created.id);
  expect(saved.title).toBe(title);
  expect(saved.content).toBe(content);
});

test('E2E-04 persists draft without overwriting title', async ({request}) => {const headers = {
    'Content-Type': 'application/json',
    'x-user-id': '1'
  };
  const title = `Draft Test ${Date.now()}`;
  const createResponse = await request.post('/api/stories', {
    headers,
    data: {
      title,
      content: 'Original content'
    }
  });

  expect(createResponse.status()).toBe(201);
  const story = await createResponse.json();
  expect(story.id).toBeTruthy();
  const patchResponse = await request.patch(
    `/api/stories/${story.id}/draft`,
    {
      headers,
      data: {
        draft_content: 'Updated Week 7 draft'
      }
    }
  );
  expect(patchResponse.status()).toBe(200);

  const getResponse = await request.get(
    `/api/stories/${story.id}`,
    { headers }
  );
  expect(getResponse.status()).toBe(200);
  const restored = await getResponse.json();
  expect(restored.draft_content).toBe('Updated Week 7 draft');
  expect(restored.title).toBe(title);
  expect(restored.content).toBe('Original content');
});
