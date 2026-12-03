import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../server/worker-ai.mjs';
import { fetchOfficialSource } from '../server/official-source.mjs';

test('rejects unrelated sources before making a request', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected fetch'); });
  assert.equal((await fetchOfficialSource('https://example.com/en-us/azure/example')).status, 400);
  assert.equal(request.mock.callCount(), 0);
});

test('fetches a Learn article with no authentication forwarded to Microsoft', async (t) => {
  const url = 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-intro';
  t.mock.method(globalThis, 'fetch', async (target, options) => {
    if (String(target).endsWith('/auth/v1/user')) {
      return Response.json({ id: 'owner', email: 'owner@example.com', email_confirmed_at: '2026-11-26' });
    }
    assert.equal(String(target), url);
    assert.equal(options.headers.Authorization, undefined);
    return new Response('<main>Azure</main>', { headers: { 'Content-Type': 'text/html' } });
  });
  const response = await worker.fetch(new Request('https://safezone.example/api/ai/source', {
    method: 'POST',
    headers: { Authorization: 'Bearer header.payload.signature' },
    body: JSON.stringify({ url }),
  }), {
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_ANON_KEY: 'public-fixture',
    AI_ALLOWED_EMAILS: 'owner@example.com',
    AI_RATE_LIMIT: { limit: async () => ({ success: true }) },
  });
  assert.deepEqual(await response.json(), { url, html: '<main>Azure</main>' });
});
