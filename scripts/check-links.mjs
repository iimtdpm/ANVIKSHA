// Checks every Source Register URL and writes qa/link-check.md (brief §10, §11).
// A link passes on HTTP 200 or a valid redirect (3xx with a Location header).
// The script identifies itself honestly and does not try to get past bot checks: a site that refuses
// scripted requests is recorded as "link could not be verified on <date>" for a person to check by hand.
// Usage: NODE_USE_ENV_PROXY=1 node scripts/check-links.mjs   (the env var is only needed behind an HTTP proxy)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sources = JSON.parse(fs.readFileSync(path.join(root, 'src/content/sources.json'), 'utf8'));
const UA = 'anviksha-linkcheck/1.0 (Source Register link check)';
const today = new Date().toLocaleDateString('en-CA');

const rows = [];
for (const s of sources) {
  let r;
  try {
    const res = await fetch(s.url, {
      redirect: 'manual',
      headers: { 'user-agent': UA },
      signal: AbortSignal.timeout(20000),
    });
    r = { status: res.status, location: res.headers.get('location') ?? '' };
  } catch (e) {
    r = { status: 0, location: '', note: `request failed: ${e.cause?.code || e.name}` };
  }
  if ([401, 403, 429, 503].includes(r.status))
    r.note = 'site refused a scripted request; check by hand in a browser';
  const ok = r.status === 200 || (r.status >= 300 && r.status < 400 && Boolean(r.location));
  rows.push({ ...s, ...r, ok });
  console.log(`${s.id.padEnd(4)} ${String(r.status).padEnd(4)} ${ok ? 'ok' : 'NOT VERIFIED'}`);
}

const md = [
  '# Source Register link check',
  '',
  `Run on ${today} by \`scripts/check-links.mjs\`. A link passes on HTTP 200 or a redirect with a Location header. "Resolves" means the URL answers; it does not mean the page content was checked (see \`qa/source-verification.md\` for that).`,
  '',
  '| ID | Status | Result | Redirects to / note |',
  '|---|---|---|---|',
  ...rows.map(
    (r) =>
      `| ${r.id} | ${r.status || '—'} | ${r.ok ? 'resolves' : `link could not be verified on ${today}`} | ${[r.location, r.note].filter(Boolean).join(' · ').replace(/\|/g, '%7C') || '—'} |`,
  ),
  '',
  `Summary: ${rows.filter((r) => r.ok).length} of ${rows.length} resolve.`,
  '',
];
fs.mkdirSync(path.join(root, 'qa'), { recursive: true });
fs.writeFileSync(path.join(root, 'qa/link-check.md'), md.join('\n'));
process.exitCode = rows.every((r) => r.ok) ? 0 : 1;
