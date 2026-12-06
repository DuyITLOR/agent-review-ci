// The contract in docs/contract/unpublish.md, as tests.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from '../helpers.js';

const BASE = 'https://leetkob.example/problems/';
let app;
beforeEach(async () => {
  app = await startApp();
});
afterEach(() => app.close());

const publish = (user, lab) => app.as(user).post(`/api/labs/${lab}/publish`);
const unpublish = (user, lab) => app.as(user).post(`/api/labs/${lab}/unpublish`);

test('the TA of the class unpublishes a published lab', async () => {
  assert.equal((await publish('ta_b', 2)).status, 200);
  const r = await unpublish('ta_b', 2);
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { lab: 2, publishedAt: null });
  assert.equal(app.publishedAt(2), null);
});

test('an admin unpublishes a published lab', async () => {
  assert.equal((await publish('admin', 2)).status, 200);
  assert.equal((await unpublish('admin', 2)).status, 200);
  assert.equal(app.publishedAt(2), null);
});

test('a lab that is not published is 409', async () => {
  const r = await unpublish('ta_b', 2);
  assert.equal(r.status, 409);
  assert.equal(r.body.type, BASE + 'not-published');
});

test('no token is 401', async () => {
  assert.equal((await unpublish(null, 2)).status, 401);
});

test('a student of the class is 403 and unpublishes nothing', async () => {
  assert.equal((await publish('ta_b', 2)).status, 200);
  const before = app.publishedAt(2);
  assert.equal((await unpublish('stu3', 2)).status, 403);
  assert.equal(app.publishedAt(2), before);
});

test('a TA of another class gets the same 404 as a missing lab, and unpublishes nothing', async () => {
  assert.equal((await publish('ta_b', 2)).status, 200);
  const before = app.publishedAt(2);
  const r = await unpublish('ta_a', 2);
  const missing = await unpublish('ta_a', 99);
  assert.equal(r.status, 404);
  assert.deepEqual(r.body, missing.body);
  assert.equal(app.publishedAt(2), before);
});
