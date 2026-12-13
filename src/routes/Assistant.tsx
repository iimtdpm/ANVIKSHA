import { useState } from 'react';
import { CaseSchema, type Case } from '../domain/case';
import type { Attempt } from '../state/attempts';
import { Button } from '../components/ui/Button';
export function Assistant({ k, attempt, save }: { k: Case; attempt?: Attempt; save?: (c: Case) => void }) {
  const [msg, set] = useState(''),
    [busy, wait] = useState(false),
    [token, key] = useState(''),
    [brief, write] = useState(''),
    [goal, objective] = useState('Test margin and liquidity assumptions'),
    [mix, change] = useState('5 Verified, 2 Contradicted, 1 Unsupported, 1 Misleading, 1 Contested');
  const task = attempt ? 'rubric' : save ? 'draft' : 'check';
  async function run() {
    wait(true);
    const clean = {
      ...k,
      claims: k.claims.map((c) => ({ ...c, approved_by: null, approved_at: null })),
      verified: false,
      status: 'draft',
    };
    const writing = attempt
      ? {
          notes: Object.values(attempt.claims).map((c) => c.note),
          omissions: attempt.omissions,
          focus: attempt.focus,
          recommendation: attempt.decision.recommendation,
          risks: attempt.decision.risks,
          steps: attempt.decision.nextSteps,
        }
      : null;
    try {
      const r = await fetch('/api/faculty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({
          task,
          data: save
            ? {
                brief,
                goal,
                mix,
                shape: {
                  ...clean,
                  sources: clean.sources.slice(0, 1),
                  claims: clean.claims.slice(0, 1),
                  omissions: clean.omissions.slice(0, 1),
                  memo_md: '[C1]',
                },
              }
            : { case: clean, writing },
        }),
      });
      if (!r.ok) throw Error();
      const { model, value } = await r.json();
      if (save) {
        const c = CaseSchema.parse({
          ...value,
          id: 'draft',
          status: 'draft',
          verified: false,
          illustrative: true,
        });
        save({
          ...c,
          ai_draft: 'live',
          source_note: 'Draft model ' + model,
          claims: c.claims.map((x) => ({ ...x, approved_by: null, approved_at: null })),
        });
      } else if (attempt) {
        const strings: string[] = [];
        JSON.stringify(writing, (_, v) => {
          if (typeof v === 'string') strings.push(v);
          return v;
        });
        const caps: Record<string, number> = {
          evidence: 10,
          focus: 12,
          decision: 15,
          omission: k.omissions.length,
        };
        const seen = new Set<string>();
        const lines: string[] = [];
        for (const p of value.points) {
          if (
            typeof p.quote !== 'string' ||
            p.quote.trim().length < 5 ||
            !strings.some((s) => s.includes(p.quote)) ||
            !Object.hasOwn(caps, p.criterion) ||
            !caps[p.criterion] ||
            seen.has(p.criterion + p.quote)
          )
            continue;
          seen.add(p.criterion + p.quote);
          caps[p.criterion]!--;
          lines.push(p.criterion + ' · “' + p.quote + '” — ' + p.reason);
        }
        set(
          model +
            ' · Provisional suggestions. Verify each quote and mark below. Omission matches share 8 points.\n' +
            (lines.join('\n') || 'No supported suggestions.'),
        );
      } else
        set(
          model +
            ' · Independent review only\n' +
            clean.claims
              .map(
                (c) =>
                  c.id +
                  ' · ' +
                  (value.findings.find((f: { id: string }) => f.id === c.id)?.review ||
                    'Missing review — check manually'),
              )
              .join('\n'),
        );
    } catch {
      set(
        'No usable response. Check the faculty token, model configuration and case format. Manual review remains available.',
      );
    } finally {
      wait(false);
      key('');
    }
  }
  return (
    <details className="card my-4 space-y-3 p-4">
      <summary className="cursor-pointer font-semibold">
        {save
          ? 'Draft from your exhibits'
          : attempt
            ? 'Request provisional rubric suggestions'
            : 'Cross-check with a second model'}
      </summary>
      <p className="text-sm">
        Optional live AI. Requires a server-configured faculty token
        {task === 'check' ? ' and a different second model' : ''}. Send only material cleared for external
        processing. {attempt ? 'This includes student writing. Obtain permission first.' : ''} Remove personal
        details.
      </p>
      {save && (
        <>
          <label>
            Case and exhibits
            <textarea
              className="field"
              maxLength={18000}
              value={brief}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <label>
            Learning objective
            <input className="field" value={goal} onChange={(e) => objective(e.target.value)} />
          </label>
          <label>
            Claim mix
            <input className="field" value={mix} onChange={(e) => change(e.target.value)} />
          </label>
        </>
      )}
      <label className="block">
        Faculty AI token
        <input
          type="password"
          autoComplete="off"
          className="field"
          value={token}
          onChange={(e) => key(e.target.value)}
        />
      </label>
      <Button disabled={busy || !token || (!!save && !brief.trim())} onClick={run}>
        {busy ? 'Working…' : 'Send for AI review'}
      </Button>
      <p className="whitespace-pre-wrap" role="status">
        {msg}
      </p>
    </details>
  );
}
