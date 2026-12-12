// Renders a case JSON file to a Markdown review copy for the person who verifies it.
// Usage: node scripts/render-case.mjs src/content/cases/drafts/koravali-weavers.draft.json docs/cases/koravali-weavers-DRAFT.md
import fs from 'node:fs';

const [, , input, output] = process.argv;
if (!input || !output) {
  console.error('Usage: node scripts/render-case.mjs <case.json> <out.md>');
  process.exit(1);
}
const c = JSON.parse(fs.readFileSync(input, 'utf8'));
const L = [];
const flag = c.status === 'draft' ? 'DRAFT — not verified — hidden from Judge Mode' : c.status;
L.push(
  `# ${c.title}`,
  '',
  `> **${flag}.** Fictional and illustrative: every name, place and figure is invented. ${c.draft_note ?? ''}`,
  '',
);
L.push(
  '## Brief',
  '',
  `**Decision question:** ${c.brief.question}`,
  '',
  `**Role:** ${c.brief.role}`,
  '',
  c.brief.context_md,
  '',
);
L.push(`**Decision options:** ${c.decision_options.join(' · ')}`, '');
L.push('## AI memo', '', c.memo_md, '');
L.push('## Exhibits', '');
for (const s of c.sources) L.push(`### ${s.id} — ${s.title} (${s.credibility})`, '', s.body_md, '');
L.push(
  '## Answer key',
  '',
  '| Claim | Key | Decisive sources | Weak-source traps | Focus |',
  '|---|---|---|---|---|',
);
for (const cl of c.claims)
  L.push(
    `| ${cl.id} | ${cl.key} | ${cl.decisive_sources.join(', ') || '—'} | ${cl.weak_source_traps.join(', ') || '—'} | ${c.focus_claims.includes(cl.id) ? 'yes' : ''} |`,
  );
L.push('');
for (const cl of c.claims) {
  L.push(`### ${cl.id} — ${cl.key}`, '', `> ${cl.text}`, '', cl.explanation, '');
  const p = cl.pushback;
  if (p.defend_flawed)
    L.push(`**Pushback (AI defends the flawed claim)${p.draft ? ', draft' : ''}:** ${p.defend_flawed}`, '');
  if (p.defend_sound)
    L.push(`**Pushback (AI defends the sound claim)${p.draft ? ', draft' : ''}:** ${p.defend_sound}`, '');
}
L.push('## Omissions (what the AI missed)', '');
for (const o of c.omissions) L.push(`- **${o.id}.** ${o.text} (${o.sources.join(', ')})`);
L.push('', '## Verifier checklist', '');
for (const item of [
  'Each key is right under the dossier §7.1 category rules (this draft used working definitions).',
  'Each explanation holds when recomputed by hand from the exhibits (the unit tests recompute them too).',
  'Every pushback line is fair, does not reveal the key, and uses no fact outside the exhibits.',
  'No name in the case belongs to a real organisation or person.',
  'The claim mix and field names pass validateKey once mapped to the sample-case.json format.',
])
  L.push(`- [ ] ${item}`);
L.push('');
fs.writeFileSync(output, L.join('\n'));
console.log(`wrote ${output}`);
