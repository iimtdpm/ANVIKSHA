import { z } from 'zod';
import { evidence } from './exhibits.mjs';
const key = 'commerce-teaching';
let token = '';
try {
  token = sessionStorage.getItem(key) || '';
} catch {
  /* memory only */
}
let queue = Promise.resolve();
export function stageOf(step: number) {
  return step === 0
    ? 'clear'
    : step <= 10
      ? 'investigate'
      : step === 11
        ? 'board'
        : step === 12
          ? 'transfer'
          : 'report';
}
async function send(mode: string, body: object) {
  if (__SINGLE_FILE__) throw Error();
  const r = await fetch('/api/coach?mode=' + mode, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { 'x-lab-session': token } : {}) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(mode === 'stage' ? 3000 : 10000),
  });
  if (!r.ok) throw Error();
  return r.json();
}
export function transition(from: number, to: number) {
  const stage = stageOf(to);
  if (stage === stageOf(from) || __SINGLE_FILE__) return;
  queue = queue.then(async () => {
    try {
      if (stage === 'investigate' && from === 0) token = '';
      const reply = await send('stage', { stage });
      if (typeof reply.session === 'string') token = reply.session;
    } catch {
      /* A missing session disables live help, never the case. */
    } finally {
      if (stage === 'clear') token = '';
      try {
        sessionStorage.setItem(key, token);
      } catch {
        /* memory only */
      }
    }
  });
}
const live = z.object({
  live: z.literal(true),
  mode: z.string(),
  provider: z.enum(['gemini', 'groq']),
  model: z.string(),
  version: z.string(),
  message: z.string(),
  evidenceId: z.enum(['E1', 'E2', 'E3', 'E4']),
  source: z.string(),
  focus: z.string(),
});
export async function ask(mode: string, body: { reason: string; stage: string }) {
  await queue;
  if (!token) throw Error();
  const r = live.parse(await send(mode, body));
  if (mode !== r.mode || r.source !== evidence[Number(r.evidenceId[1]) - 1] || !body.reason.includes(r.focus))
    throw Error();
  return r;
}
