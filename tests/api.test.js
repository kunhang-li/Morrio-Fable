const request = require('supertest');
process.env.DB_PATH = './server/db/fable.sqlite';
process.env.PORT = '4001';
const app = require('../server/index');

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /api/prompts', () => {
  it('returns an array of prompts', async () => {
    const res = await request(app).get('/api/prompts');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('each prompt has id, text, and order_index', async () => {
    const res = await request(app).get('/api/prompts');
    res.body.forEach((p) => {
      expect(p).toHaveProperty('id');
      expect(p).toHaveProperty('text');
      expect(p).toHaveProperty('order_index');
    });
  });
});

describe('GET /api/users', () => {
  it('returns an array of users', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('POST /api/stories', () => {
  it('creates a story with valid data and returns 201', async () => {
    const res = await request(app)
      .post('/api/stories')
      .set('x-user-id', '1')
      .send({ title: 'Test Story', content: 'Some content' });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('Test Story');
  });

  it('returns 401 when x-user-id header is missing', async () => {
    const res = await request(app)
      .post('/api/stories')
      .send({ title: 'No Auth Story', content: 'content' });
    expect(res.status).toBe(401);
  });

  test('returns 400 when story title is missing', async () => {
    const res = await request(app)
      .post('/api/stories')
      .set('x-user-id', '1')
      .send({ content: 'Story without title' });
  
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Title is required');
  });
});

describe('GET /api/stories', () => {
  it('returns stories for authenticated user', async () => {
    const res = await request(app)
      .get('/api/stories')
      .set('x-user-id', '1');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('returns 401 without auth header', async () => {
    const res = await request(app).get('/api/stories');
    expect(res.status).toBe(401);
  });
});


describe('PATCH /api/stories/:id/draft', () => {
  let storyId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/stories')
      .set('x-user-id', '1')
      .send({
        title: 'Autosave Test Story',
        content: 'Original content'
      });

    expect(res.status).toBe(201);
    storyId = res.body.id;
  });

  test('saves draft content and returns 200', async () => {
    const res = await request(app)
      .patch(`/api/stories/${storyId}/draft`)
      .set('x-user-id', '1')
      .send({
        draft_content: 'Automatically saved content'
      });

    expect(res.status).toBe(200);
    expect(res.body.draft_content).toBe(
      'Automatically saved content'
    );
  });

  test('returns 400 when draft_content is missing', async () => {
    const res = await request(app)
      .patch(`/api/stories/${storyId}/draft`)
      .set('x-user-id', '1')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBe(
      'draft_content must be a string'
    );
  });

  test('returns 404 when story does not exist', async () => {
    const res = await request(app)
      .patch('/api/stories/999999999/draft')
      .set('x-user-id', '1')
      .send({
        draft_content: 'Some draft'
      });

    expect(res.status).toBe(404);
  });

  test('returns 401 when authentication is missing', async () => {
    const res = await request(app)
      .patch(`/api/stories/${storyId}/draft`)
      .send({
        draft_content: 'Unauthorized draft'
      });

    expect(res.status).toBe(401);
  });

  test('persists the draft in SQLite', async () => {
    const draft = 'Persisted draft content';

    const saveRes = await request(app)
      .patch(`/api/stories/${storyId}/draft`)
      .set('x-user-id', '1')
      .send({ draft_content: draft });

    expect(saveRes.status).toBe(200);
    const getRes = await request(app)
      .get(`/api/stories/${storyId}`)
      .set('x-user-id', '1');

    expect(getRes.status).toBe(200);
    expect(getRes.body.draft_content).toBe(draft);
    expect(getRes.body.content).toBe('Original content');
  });


test('updates draft_content without changing the title', async () => {
  const originalTitle = 'Autosave Test Story';
  const newDraft = 'Updated draft for Week 6';

  const patchRes = await request(app)
    .patch(`/api/stories/${storyId}/draft`)
    .set('x-user-id', '1')
    .send({
      draft_content: newDraft,
      title: 'This title should not be applied'
    });

  expect(patchRes.status).toBe(200);
  expect(patchRes.body.draft_content).toBe(newDraft);
  expect(patchRes.body.title).toBe(originalTitle);

  const getRes = await request(app)
    .get(`/api/stories/${storyId}`)
    .set('x-user-id', '1');

  expect(getRes.status).toBe(200);
  expect(getRes.body.draft_content).toBe(newDraft);
  expect(getRes.body.title).toBe(originalTitle);
});

});



describe('Onboarding Progress API', () => {
  const userId = '1';
  const endpoint = '/api/onboarding/progress';
  const { getDb, initDb } = require('../server/db/database');

  beforeAll(() => {
    const db = initDb();
    db.close();
  });

  beforeEach(() => {
    const db = getDb();
    db.prepare(
      'DELETE FROM onboarding_progress WHERE user_id = ?'
    ).run(Number(userId));
    db.close();
  });

  test('GET returns initial progress for a new user', async () => {
    const res = await request(app)
      .get(endpoint)
      .set('x-user-id', userId);

    expect(res.status).toBe(200);
    expect(res.body.current_step).toBe(0);
    expect(res.body.completed_steps).toEqual([]);
  });

  test('PATCH saves onboarding progress', async () => {
    const res = await request(app)
      .patch(endpoint)
      .set('x-user-id', userId)
      .send({
        current_step: 3,
        completed_steps: [0, 1, 2]
      });

    expect(res.status).toBe(200);
    expect(res.body.current_step).toBe(3);
    expect(res.body.completed_steps).toEqual([0, 1, 2]);
  });

  test('GET restores Step 4 after progress is saved', async () => {
    const saveRes = await request(app)
      .patch(endpoint)
      .set('x-user-id', userId)
      .send({
        current_step: 3,
        completed_steps: [0, 1, 2]
      });

    expect(saveRes.status).toBe(200);

    const restoreRes = await request(app)
      .get(endpoint)
      .set('x-user-id', userId);

    expect(restoreRes.status).toBe(200);
    expect(restoreRes.body.current_step).toBe(3);
    expect(restoreRes.body.completed_steps).toEqual([0, 1, 2]);
  });

  test('PATCH rejects an invalid step index', async () => {
    const res = await request(app)
      .patch(endpoint)
      .set('x-user-id', userId)
      .send({
        current_step: 7,
        completed_steps: [0, 1, 2]
      });

    expect(res.status).toBe(400);
  });

  test('PATCH rejects incorrect completed steps', async () => {
    const res = await request(app)
      .patch(endpoint)
      .set('x-user-id', userId)
      .send({
        current_step: 3,
        completed_steps: [0, 2]
      });

    expect(res.status).toBe(400);
  });

  test('PATCH rejects outdated progress updates', async () => {
    const firstRes = await request(app)
      .patch(endpoint)
      .set('x-user-id', userId)
      .send({
        current_step: 3,
        completed_steps: [0, 1, 2]
      });

    expect(firstRes.status).toBe(200);

    const outdatedRes = await request(app)
      .patch(endpoint)
      .set('x-user-id', userId)
      .send({
        current_step: 2,
        completed_steps: [0, 1]
      });

    expect(outdatedRes.status).toBe(409);

    const checkRes = await request(app)
      .get(endpoint)
      .set('x-user-id', userId);

    expect(checkRes.body.current_step).toBe(3);
  });

  test('GET and PATCH require authentication', async () => {
    const getRes = await request(app).get(endpoint);

    expect(getRes.status).toBe(401);

    const patchRes = await request(app)
      .patch(endpoint)
      .send({
        current_step: 3,
        completed_steps: [0, 1, 2]
      });

    expect(patchRes.status).toBe(401);
  });
});
