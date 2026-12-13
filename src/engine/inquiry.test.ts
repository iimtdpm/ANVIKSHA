import { it, expect, vi, afterEach } from 'vitest';
import { inquiry } from '../../server/inquiry.mjs';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
function run(...values: unknown[]) {
  vi.stubEnv('AI_PROVIDER', 'groq');
  vi.stubEnv('GROQ_API_KEY', 'fake');
  vi.stubEnv('AI_ENABLED', 'true');
  vi.stubEnv('AI_MODEL', 'openai/gpt-oss-20b');
  const fetcher = vi.fn(async () =>
    Response.json({ choices: [{ message: { content: JSON.stringify(values.shift()) } }] }),
  );
  vi.stubGlobal('fetch', fetcher);
  return inquiry(
    { body: { phase: 'challenge', claim: 'C4', reason: 'Verify fees.' } },
    {
      status() {
        return this;
      },
      json(data: unknown) {
        return data;
      },
    },
  );
}
const ok = { topic: 0, question: 1, sentence: 0, change: 1, probe: 0 };
it('renders only bounded prompts and a separate hypothetical', async () => {
  const r = await run({ ...ok, message: 'invented information' });
  expect(r.live).toBe(true);
  expect(r.message).not.toContain('invented');
  expect(r.hypothetical).toContain('commission');
});
it('retries an invalid index once then falls back', async () => {
  expect((await run({ ...ok, probe: 7 }, ok)).live).toBe(true);
  expect((await run({ ...ok, change: -1 }, { ...ok, sentence: 9 }, ok)).live).toBe(false);
  expect(fetch).toHaveBeenCalledTimes(2);
});
