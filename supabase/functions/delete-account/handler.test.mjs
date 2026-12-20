import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeleteAccountHandler } from './handler.mjs';
const now = Date.parse('2026-12-20T14:00:00Z');
const user = { id: 'verified-user', last_sign_in_at: new Date(now - 1000).toISOString() };
const req = (body = { confirmation: 'DELETE' }, auth = 'Bearer valid') => new Request('https://example.invalid/delete-account', { method: 'POST', headers: { authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('missing authentication cannot reach deletion', async () => {
  let called = false;
  const handler = createDeleteAccountHandler({ authenticate: async () => user, deleteUser: async () => { called = true; }, now: () => now });
  assert.equal((await handler(req(undefined, ''))).status, 401);
  assert.equal(called, false);
});
test('invalid token and missing explicit confirmation cannot delete', async () => {
  let called = false;
  const handler = createDeleteAccountHandler({ authenticate: async () => null, deleteUser: async () => { called = true; }, now: () => now });
  assert.equal((await handler(req())).status, 401);
  assert.equal((await handler(req({}))).status, 400);
  assert.equal(called, false);
});
test('stale or future sign-in is rejected', async () => {
  for (const delta of [-11 * 60_000, 120_000]) {
    let called = false;
    const handler = createDeleteAccountHandler({ authenticate: async () => ({ ...user, last_sign_in_at: new Date(now + delta).toISOString() }), deleteUser: async () => { called = true; }, now: () => now });
    assert.equal((await handler(req())).status, 403);
    assert.equal(called, false);
  }
});
test('body cannot redirect deletion to a different account', async () => {
  let target;
  const handler = createDeleteAccountHandler({ authenticate: async () => user, deleteUser: async (id) => { target = id; return {}; }, now: () => now });
  const response = await handler(req({ confirmation: 'DELETE', userId: 'someone-else' }));
  assert.equal(response.status, 200);
  assert.equal(target, user.id);
  assert.deepEqual(await response.json(), { deleted: true });
});
test('backend failure never reports deletion success', async () => {
  const handler = createDeleteAccountHandler({ authenticate: async () => user, deleteUser: async () => ({ error: new Error('failed') }), now: () => now });
  assert.equal((await handler(req())).status, 503);
});
