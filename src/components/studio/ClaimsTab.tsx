import { CircleCheck, CircleX, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import type { CaseEditorProps } from '../../routes/StudioCase';
import { CATEGORY_IDS } from '../../domain/case';
import { blankClaim, claimMix, memoMarkers, nextId } from '../../domain/studio';
import { Button } from '../ui/Button';
import { CategoryIcon } from '../case/CategoryIcon';
import { CheckGroup, TextField } from './Fields';

export function ClaimsTab({ kase, readOnly, update }: CaseEditorProps) {
  const mix = claimMix(kase);
  const markers = memoMarkers(kase);
  const exhibitOptions = kase.sources.map((s) => ({ value: s.id, label: s.id }));

  return (
    <div className="space-y-10">
      <section aria-labelledby="mix-h" className="space-y-4">
        <h2 id="mix-h" className="text-xl">
          Claim mix
        </h2>
        <p className="max-w-3xl text-sm text-ink-soft">
          Checked live against the answer-key rules (dossier §7.7). Set each claim&apos;s category in Review
          and publish.
        </p>
        <ul className="grid gap-2 sm:grid-cols-5" aria-label="Claims per category">
          {CATEGORY_IDS.map((c) => (
            <li key={c} className="flex items-center gap-2 rounded-lg border border-rule px-3 py-2 text-sm">
              <CategoryIcon id={c} />
              <span>{c}</span>
              <span className="ml-auto font-semibold tabular-nums">{mix.counts[c]}</span>
            </li>
          ))}
        </ul>
        <ul className="space-y-1 text-sm" aria-label="Rules">
          {mix.rules.map((r) => (
            <li key={r.label} className="flex items-center gap-2">
              {r.ok ? (
                <CircleCheck aria-hidden="true" className="size-4 text-verified" />
              ) : (
                <CircleX aria-hidden="true" className="size-4 text-contradicted" />
              )}
              <span>
                {r.label}: <strong>{r.value}</strong>{' '}
                <span className={r.ok ? 'text-verified-ink' : 'text-contradicted'}>
                  {r.ok ? 'met' : 'not met'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="memo-h" className="space-y-3">
        <h2 id="memo-h" className="text-xl">
          The AI memo
        </h2>
        <TextField
          label="Memo (markdown, with claim markers such as [C1])"
          value={kase.memo_md}
          readOnly={readOnly}
          rows={12}
          onChange={(memo_md) => update((k) => ({ ...k, memo_md }))}
        />
        {(markers.unknown.length > 0 || markers.unmarked.length > 0) && (
          <ul className="list-disc pl-5 text-sm text-contradicted">
            {markers.unknown.length > 0 && <li>Markers with no claim: {markers.unknown.join(', ')}</li>}
            {markers.unmarked.length > 0 && (
              <li>Claims the memo never marks: {markers.unmarked.join(', ')}</li>
            )}
          </ul>
        )}
      </section>

      <section aria-labelledby="claims-h" className="space-y-3">
        <h2 id="claims-h" className="text-xl">
          Claims
        </h2>
        <ol className="divide-y divide-rule rounded-xl border border-rule">
          {kase.claims.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
              <span className="font-semibold">{c.id}</span>
              <span className="inline-flex items-center gap-1 text-ink-soft">
                <CategoryIcon id={c.key} /> {c.key}
              </span>
              <span className="min-w-0 flex-1 basis-60">{c.text}</span>
              <Link to={`?tab=review#claim-${c.id}`} replace className="text-sm">
                Review<span className="sr-only"> {c.id}</span>
              </Link>
              {!readOnly && (
                <Button
                  variant="quiet"
                  onClick={() =>
                    update((k) => ({
                      ...k,
                      claims: k.claims.filter((x) => x.id !== c.id),
                      focus_claims: k.focus_claims.filter((f) => f !== c.id),
                    }))
                  }
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  <span className="sr-only">Delete {c.id}</span>
                </Button>
              )}
            </li>
          ))}
        </ol>
        {!readOnly && (
          <Button
            variant="secondary"
            onClick={() =>
              update((k) => ({
                ...k,
                claims: [
                  ...k.claims,
                  blankClaim(
                    nextId(
                      'C',
                      k.claims.map((c) => c.id),
                    ),
                  ),
                ],
              }))
            }
          >
            <Plus aria-hidden="true" className="size-4" /> Add a claim
          </Button>
        )}
      </section>

      <section aria-labelledby="focus-h" className="space-y-3">
        <h2 id="focus-h" className="text-xl">
          Focus claims and omissions
        </h2>
        <CheckGroup
          legend="Focus claims (exactly 3): students argue these in depth"
          options={kase.claims.map((c) => ({ value: c.id, label: c.id }))}
          selected={kase.focus_claims}
          disabled={readOnly}
          onChange={(focus_claims) => update((k) => ({ ...k, focus_claims }))}
        />
        <h3 className="pt-4 text-lg">Omissions</h3>
        <p className="max-w-3xl text-sm text-ink-soft">
          What the memo leaves out that matters for the decision. Faculty match students&apos; answers to
          these when marking.
        </p>
        <ol className="space-y-4">
          {kase.omissions.map((o, i) => (
            <li key={o.id} className="space-y-3 rounded-xl border border-rule p-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold">{o.id}</h4>
                {!readOnly && (
                  <Button
                    variant="quiet"
                    onClick={() =>
                      update((k) => ({ ...k, omissions: k.omissions.filter((x) => x.id !== o.id) }))
                    }
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    <span className="sr-only">Delete {o.id}</span>
                  </Button>
                )}
              </div>
              <TextField
                label={`${o.id} title`}
                value={o.title ?? ''}
                readOnly={readOnly}
                onChange={(title) =>
                  update((k) => ({
                    ...k,
                    omissions: k.omissions.map((x, j) => (j === i ? { ...x, title } : x)),
                  }))
                }
              />
              <TextField
                label={`${o.id} description`}
                value={o.text}
                readOnly={readOnly}
                rows={3}
                onChange={(text) =>
                  update((k) => ({
                    ...k,
                    omissions: k.omissions.map((x, j) => (j === i ? { ...x, text } : x)),
                  }))
                }
              />
              <CheckGroup
                legend={`${o.id} evidence`}
                options={exhibitOptions}
                selected={o.sources}
                disabled={readOnly}
                onChange={(sources) =>
                  update((k) => ({
                    ...k,
                    omissions: k.omissions.map((x, j) => (j === i ? { ...x, sources } : x)),
                  }))
                }
              />
            </li>
          ))}
        </ol>
        {!readOnly && (
          <Button
            variant="secondary"
            onClick={() =>
              update((k) => ({
                ...k,
                omissions: [
                  ...k.omissions,
                  {
                    id: nextId(
                      'O',
                      k.omissions.map((o) => o.id),
                    ),
                    title: '',
                    text: '',
                    sources: [],
                  },
                ],
              }))
            }
          >
            <Plus aria-hidden="true" className="size-4" /> Add an omission
          </Button>
        )}
      </section>
    </div>
  );
}
