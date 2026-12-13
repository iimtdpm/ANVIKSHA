import { useState } from 'react';
import { ENGINE_VERSION } from '../engine/kasauti-scoring';
import { z } from 'zod';
import type { Case } from '../domain/case';
import { CategoryId } from '../domain/case';
import { useAttempts, type Attempt } from '../state/attempts';
import { download } from '../lib/download';
import { selectPushback } from '../domain/pushback';
import { Link } from 'react-router';

const text = z.string().max(6000);
const conf = z.number().min(20).max(100);
const date = z.string().datetime();
const packet = z.object({
  scoringVersion: z.literal(ENGINE_VERSION),
  id: z.string().regex(/^att-[a-z0-9]+-[a-z0-9]+$/),
  caseId: text,
  classCode: z.string().regex(/^[A-Z0-9-]{1,20}$/),
  createdAt: date,
  submittedAt: date,
  updatedAt: date,
  initial: z.object({ decision: text, confidence: z.number().min(0).max(100), lockedAt: date }),
  claims: z.record(
    z.string().regex(/^C\d+$/),
    z.object({ category: CategoryId, confidence: conf, evidence: z.array(z.string()).max(100), note: text }),
  ),
  pushback: z.record(
    z.string().regex(/^C\d+$/),
    z.object({
      choice: z.enum(['hold', 'revise']),
      reason: text,
      revised: z.object({ category: CategoryId.optional(), confidence: conf.optional() }),
      at: date,
    }),
  ),
  omissions: z.array(text),
  focus: z.record(
    z.string().regex(/^C\d+$/),
    z.object({ assumption: text, argument: text, counterargument: text, limitation: text }),
  ),
  decision: z.object({
    recommendation: text,
    risks: text,
    nextSteps: text,
    confidence: z.number().min(0).max(100),
    finalChoice: text,
  }),
  reflection: text,
  appeal: text.optional(),
  effort: text.optional(),
  satisfaction: text.optional(),
});
export function Share({ attempt: a }: { attempt: Attempt }) {
  const update = useAttempts((s) => s.update);
  return (
    <section className="card mt-6 space-y-4 p-6">
      <h2 className="text-xl">Review &amp; next round</h2>
      <label className="block">
        Flag a claim or appeal a score
        <textarea
          className="field"
          placeholder="Include the claim ID, exhibit and reason."
          maxLength={500}
          value={a.appeal || ''}
          onChange={(e) =>
            update(a.id, (x) => {
              x.appeal = e.target.value;
            })
          }
        />
      </label>
      {(['effort', 'satisfaction'] as const).map((k) => (
        <label key={k} className="mr-4 inline-block">
          Rate {k}{' '}
          <select
            className="field"
            value={a[k] || ''}
            onChange={(e) =>
              update(a.id, (x) => {
                x[k] = e.target.value;
              })
            }
          >
            <option value="">Optional</option>
            {['1 · Low', '2', '3', '4', '5 · High'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      ))}
      <p className="text-sm">
        Saved in this browser. To share with your instructor, send the exported file privately. It contains
        your written answers, appeal, timings and ratings. Leave out personal details. Research use requires
        separate consent.
      </p>
      <button
        className="underline"
        onClick={() =>
          download(
            a.id + '.json',
            JSON.stringify({
              ...a,
              scoringVersion: ENGINE_VERSION,
              queries: undefined,
              queryCount: a.queries.length,
              assisted: undefined,
              pushbackItems: undefined,
            }),
            'application/json',
          )
        }
      >
        Export for faculty
      </button>
      <Link className="ml-5 underline" to="/">
        Compare rounds →
      </Link>
    </section>
  );
}
export function adjusted(k: Case, exclude: string[]) {
  const claims = k.claims.filter((c) => !exclude.includes(c.id));
  return { ...k, claims };
}
export function ReviewTools({
  k,
  excluded,
  setExcluded,
  code,
  setCode,
}: {
  k: Case;
  excluded: string[];
  setExcluded: (x: string[]) => void;
  code: string;
  setCode: (s: string) => void;
}) {
  const all = useAttempts((s) => s.attempts),
    seed = useAttempts((s) => s.seed);
  const [msg, setMsg] = useState('');
  const rows = Object.values(all).filter((a) => !a.synthetic && a.submittedAt && a.caseId === k.id);
  return (
    <details className="card my-4 p-5">
      <summary className="cursor-pointer font-semibold">
        Class files, appeals &amp; scoring corrections
      </summary>
      <label className="my-3 block">
        Show class{' '}
        <select className="field" value={code} onChange={(e) => setCode(e.target.value)}>
          <option value="">All codes</option>
          {[...new Set(rows.map((a) => a.classCode))].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Import student exports for this case{' '}
        <input
          type="file"
          accept=".json"
          multiple
          onChange={async (e) => {
            let added = 0,
              failed = 0;
            for (const file of Array.from(e.target.files || [])) {
              try {
                if (file.size > 250000) throw Error();
                const raw = JSON.parse(await file.text()),
                  a = packet.parse(raw);
                if (
                  a.caseId !== k.id ||
                  useAttempts.getState().attempts[a.id] ||
                  k.claims.some(
                    (c) =>
                      !a.claims[c.id] ||
                      a.claims[c.id]!.evidence.some((id) => !k.sources.some((s) => s.id === id)),
                  )
                )
                  throw Error();
                const pushbackItems = selectPushback(k, a.claims);
                seed([
                  {
                    ...a,
                    alias: 'Participant ' + a.id.slice(-6),
                    step: 8,
                    showTimer: false,
                    queries: [],
                    pushbackItems,
                    importedQueries: Number.isInteger(raw.queryCount) ? raw.queryCount : 0,
                  },
                ]);
                added++;
              } catch {
                failed++;
              }
            }
            setMsg(
              added +
                ' imported · ' +
                failed +
                ' skipped (duplicate, invalid, earlier scoring version or different case).',
            );
            e.target.value = '';
          }}
        />
      </label>
      <p role="status">{msg}</p>
      <p className="my-3">
        Withdraw claims from automatic scoring for this case on this device. Reports and class results
        recalculate. Keep at least one claim in each trust direction and one source trap. Recheck written
        marks manually.
      </p>
      {k.claims.map((c) => {
        const selected = excluded.includes(c.id),
          next = selected ? excluded.filter((id) => id !== c.id) : [...excluded, c.id],
          remaining = adjusted(k, next).claims;
        return (
          <label key={c.id} className="mr-4 inline-block">
            <input
              type="checkbox"
              disabled={
                !selected &&
                (!remaining.some((c) => c.key === 'Verified') ||
                  !remaining.some((c) => c.key !== 'Verified') ||
                  !remaining.some((c) => c.weak_source_traps.length))
              }
              checked={selected}
              onChange={() => {
                localStorage.setItem('withdraw:' + k.id, JSON.stringify(next));
                setExcluded(next);
              }}
            />{' '}
            {c.id}
          </label>
        );
      })}
      {rows
        .filter((a) => !code || code === a.classCode)
        .map((a) => (
          <p className="mt-3" key={a.id}>
            <Link to={'/review/' + a.id}>
              {a.alias} · {a.classCode}
            </Link>{' '}
            · {Math.round((Date.parse(a.submittedAt!) - Date.parse(a.createdAt)) / 60000)} min elapsed ·{' '}
            {a.importedQueries ?? a.queries.length} queries · Effort {a.effort || '–'} · Satisfaction{' '}
            {a.satisfaction || '–'} · {a.appeal || 'No appeal'}
          </p>
        ))}
    </details>
  );
}
export function exclusions(id?: string): string[] {
  return JSON.parse(localStorage.getItem('withdraw:' + id) || '[]');
}
