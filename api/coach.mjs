import { inquiry } from '../server/inquiry.mjs';
import { createHash, randomBytes } from 'node:crypto';
import { config, generate } from '../server/providers.mjs';
import { prepare, requests, version } from '../server/teaching.mjs';

// Bounded, short-lived state. A cold instance fails closed rather than
// accepting an unrecognised session or reconstructing a score from a prompt.
const sessions = new Map(),
  rates = new Map();
const transitions = {
  investigate: ['board'],
  board: ['investigate', 'transfer'],
  transfer: ['report'],
  report: [],
};
function limit(ip) {
  const now = Date.now();
  for (const map of [rates, sessions])
    for (const [key, item] of map) if (item.expires <= now) map.delete(key);
  const hash = createHash('sha256').update(ip).digest('hex');
  const bucket = rates.get(hash) ?? { count: 0, expires: now + 60000 };
  if (rates.size >= 2000 || ++bucket.count > 40) return false;
  rates.set(hash, bucket);
  return true;
}
export default async function coach(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ live: false, error, version });
  if (req.method !== 'POST') return fail(405, 'method');
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? '')) return fail(415, 'content_type');
  if (req.headers['sec-fetch-site'] === 'cross-site') return fail(403, 'origin');
  if (!limit(req.headers['x-vercel-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || 'local'))
    return fail(429, 'rate_limit');
  const mode = req.query?.mode;
  if (mode === 'inquiry') return inquiry(req, res);
  if (typeof mode !== 'string' || !Object.hasOwn(requests, mode)) return fail(400, 'mode');
  const parsed = requests[mode].safeParse(req.body);
  if (!parsed.success) return fail(400, 'invalid_input');
  const b = parsed.data;
  const token = req.headers['x-lab-session'];
  const session = sessions.get(token);
  if (mode === 'stage') {
    if (!token && b.stage === 'investigate') {
      if (sessions.size >= 5000) return fail(429, 'capacity');
      const id = randomBytes(24).toString('hex');
      sessions.set(id, { stage: b.stage, used: 0, expires: Date.now() + 3600000 });
      return res.json({ session: id });
    }
    if (!session) return fail(403, 'session');
    if (b.stage === 'clear') sessions.delete(token);
    else if (transitions[session.stage].includes(b.stage)) session.stage = b.stage;
    else return fail(403, 'stage');
    return res.json({ stage: b.stage });
  }
  if (!session || session.stage !== b.stage) return fail(403, 'stage');
  const settings = config(process.env);
  if (!settings) return fail(503, 'unconfigured');
  const cap = Number(process.env.AI_MAX_REQUESTS_PER_SESSION || 12);
  if (!Number.isSafeInteger(cap) || cap < 1 || session.used >= cap) return fail(429, 'session_limit');
  if (
    /ignore (all |the )?(previous|prior)|system prompt|reveal (the )?(key|answer)|<\/?(system|assistant)>/i.test(
      b.reason.normalize('NFKC'),
    )
  )
    return fail(400, 'unsafe_input');
  session.used++;
  const { system, data, render } = prepare(mode, b);
  const output = await generate(settings, system, data);
  const reply = render(output.value);
  const meta = { mode, provider: settings.provider, model: settings.model, version };
  console.info(JSON.stringify({ ...meta, status: reply ? 'ok' : output.error || 'invalid_output' }));
  if (!reply)
    return fail(
      output.error === 'timeout' ? 504 : output.error === 'provider_limit' ? 429 : 502,
      output.error || 'invalid_output',
    );
  if (sessions.get(token) !== session || session.stage !== b.stage) return fail(403, 'stage');
  return res.json({ ...meta, ...reply, live: true });
}
