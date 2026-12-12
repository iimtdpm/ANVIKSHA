import { it, expect, vi, afterEach } from 'vitest';
import coach from '../../api/coach.mjs';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('rejects malformed requests, provider failures and answer leaks', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test');
  vi.stubEnv('GEMINI_MODEL', 'test');
  const res = { status: vi.fn().mockReturnThis(), end: vi.fn(), json: vi.fn() };
  const body = { reason: 'net revenue', claim: 'test', decision: 'Pilot' };
  await coach({ method: 'POST' }, res);
  expect(res.status).toHaveBeenCalledWith(400);
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'Is this Verified?' }] } }] }),
      }),
  );
  await coach({ method: 'POST', body }, res);
  expect(res.status).toHaveBeenLastCalledWith(429);
  await coach({ method: 'POST', body }, res);
  expect(res.status).toHaveBeenLastCalledWith(502);
  expect(res.json).not.toHaveBeenCalled();
});
