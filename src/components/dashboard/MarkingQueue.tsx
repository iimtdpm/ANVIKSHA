import { Assistant } from '../../routes/Assistant';
import { useId, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import type { Case } from '../../domain/case';
import type { ClassRow } from '../../domain/dashboard';
import { finalLabels } from '../../domain/attempt';
import { toEngineResponse } from '../../domain/scoring';
import { ASSISTED_MAX, isNamedApprover, scoreAttempt } from '../../engine/kasauti-scoring';
import { useAttempts, type Attempt, type AssistedRecord } from '../../state/attempts';
import { useStudio } from '../../state/studio';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

// Rubric descriptors: dossier §7.4, verbatim.
const EVIDENCE_LEVELS = [
  {
    name: 'Excellent',
    range: '9–10',
    text: 'Uses the decisive figures correctly, notes their limits, and links each to the claim',
  },
  {
    name: 'Good',
    range: '6–8',
    text: "Uses relevant evidence; misses some context (e.g. a survey's conditional wording)",
  },
  { name: 'Developing', range: '3–5', text: 'Names sources but misreads or does not connect them' },
  { name: 'Weak', range: '0–2', text: 'Asserts without evidence, or relies on weak sources' },
];
const FOCUS_CRITERIA = [
  'naming the hidden assumption',
  'a logical argument',
  'a counterargument',
  'a limitation or alternative reading',
];
const FOCUS_FIELDS = ['assumption', 'argument', 'counterargument', 'limitation'] as const;
const DECISION_CRITERIA = [
  {
    key: 'evidence',
    name: 'Supported by evidence',
    max: 5,
    text: 'Every key reason traces to an exhibit or a recomputed figure',
  },
  {
    key: 'risks',
    name: 'Risks and trade-offs',
    max: 4,
    text: 'Names the main downside of the chosen option and what is given up',
  },
  {
    key: 'feasibility',
    name: 'Practical feasibility',
    max: 3,
    text: 'The recommendation can actually be executed by this organisation',
  },
  {
    key: 'uncertainties',
    name: 'Uncertainties and next steps',
    max: 3,
    text: 'States what is still unknown and how to resolve it before committing',
  },
] as const;
type DecisionKey = (typeof DECISION_CRITERIA)[number]['key'];

const STATUS_TEXT = {
  illustrative: 'Illustrative marking',
  provisional: 'Provisional until faculty confirm',
  confirmed: 'Confirmed by faculty',
} as const;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

/** Assisted-score queue (brief §7.5): faculty mark the 45 rubric points for each submitted attempt in this browser. */
export function MarkingQueue({ kase, rows }: { kase: Case; rows: ClassRow[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const current = rows.find((r) => r.id === selected)?.attempt;

  if (!rows.length)
    return (
      <p className="text-sm text-ink-soft">
        No submitted attempts in this browser yet. When a student submits an attempt on this device, it
        appears here for marking.
      </p>
    );

  return (
    <div className="space-y-6">
      <div
        role="region"
        aria-label="Attempts to mark"
        tabIndex={0}
        className="relative overflow-x-auto rounded-xl border border-rule bg-paper"
      >
        <table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="sr-only">Submitted attempts and their marking status</caption>
          <thead>
            <tr className="bg-parchment">
              {['Student', 'Submitted', 'Automatic (of 55)', 'Assisted (of 45)', 'Status', ''].map((h) => (
                <th key={h} scope="col" className="border-b border-rule px-3 py-2 text-xs font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, alias, submittedAt, result }) => (
              <tr key={id} className={id === selected ? 'bg-gold-pale/50' : undefined}>
                <th scope="row" className="border-b border-rule/70 px-3 py-2 font-medium">
                  {alias}
                </th>
                <td className="border-b border-rule/70 px-3 py-2">
                  {submittedAt ? formatDate(submittedAt) : ''}
                </td>
                <td className="border-b border-rule/70 px-3 py-2 tabular-nums">
                  {result.automatic.total.toFixed(1)}
                </td>
                <td className="border-b border-rule/70 px-3 py-2 tabular-nums">
                  {result.assisted ? result.assisted.total.toFixed(1) : '–'}
                </td>
                <td className="border-b border-rule/70 px-3 py-2">
                  {result.assisted ? STATUS_TEXT[result.assisted.status] : 'Pending faculty review'}
                </td>
                <td className="border-b border-rule/70 px-3 py-2">
                  <Button
                    variant="secondary"
                    onClick={() => setSelected(id === selected ? null : id)}
                    aria-expanded={id === selected}
                  >
                    {id === selected ? 'Close' : 'Mark'}
                    <span className="sr-only"> {alias}</span>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {current && (
        <RubricPanel key={current.id} kase={kase} attempt={current} onDone={() => setSelected(null)} />
      )}
    </div>
  );
}

function RubricPanel({ kase, attempt, onDone }: { kase: Case; attempt: Attempt; onDone: () => void }) {
  const update = useAttempts((s) => s.update);
  const approver = useStudio((s) => s.approver);
  const setApprover = useStudio((s) => s.setApprover);
  const prior = attempt.assisted;
  const [evidence, setEvidence] = useState(prior?.evidenceInterpretation ?? 0);
  const [omissions, setOmissions] = useState<string[]>(prior?.omissionsFound ?? []);
  const [focus, setFocus] = useState<Record<string, boolean[]>>(
    () =>
      prior?.focusDetail ??
      Object.fromEntries(kase.focus_claims.map((id) => [id, FOCUS_CRITERIA.map(() => false)])),
  );
  const [decision, setDecision] = useState<Record<DecisionKey, number>>(
    prior?.decisionDetail ?? { evidence: 0, risks: 0, feasibility: 0, uncertainties: 0 },
  );
  const [saved, setSaved] = useState<string | null>(null);
  const nameId = useId();
  const evId = useId();
  const labels = finalLabels(kase, attempt);

  const focusPoints = Object.values(focus).reduce((n, xs) => n + xs.filter(Boolean).length, 0);
  const decisionPoints = DECISION_CRITERIA.reduce((n, c) => n + decision[c.key], 0);
  const record = (status: AssistedRecord['status']): AssistedRecord => ({
    evidenceInterpretation: evidence,
    omissionsFound: omissions,
    focusReasoning: focusPoints,
    decisionQuality: decisionPoints,
    focusDetail: focus,
    decisionDetail: decision,
    status,
    ...(status === 'confirmed' ? { by: approver.trim(), at: new Date().toISOString() } : {}),
  });
  // The preview comes from the engine, so the omission points use its own formula.
  const preview = scoreAttempt(kase, { ...toEngineResponse(kase, attempt), assisted: record('provisional') });
  const named = isNamedApprover(approver);

  const save = (status: 'provisional' | 'confirmed') => {
    update(attempt.id, (a) => {
      a.assisted = record(status);
    });
    setSaved(
      status === 'confirmed'
        ? `Marking for ${attempt.alias} confirmed by ${approver.trim()}.`
        : `Marking for ${attempt.alias} saved as provisional.`,
    );
  };

  return (
    <section aria-labelledby="rubric-h" className="card space-y-8 p-5 md:p-6">
      <Assistant k={kase} attempt={attempt} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="rubric-h" className="text-xl">
            Marking {attempt.alias}
          </h3>
          <p className="mt-1 text-sm text-ink-soft">
            {prior
              ? prior.status === 'confirmed'
                ? `Confirmed by ${prior.by ?? 'faculty'}${prior.at ? ` on ${formatDate(prior.at)}` : ''}. You can override it.`
                : STATUS_TEXT[prior.status]
              : 'Not yet marked.'}
          </p>
        </div>
        <p className="text-right text-sm">
          Assisted <strong className="tabular-nums">{preview.assisted!.total.toFixed(1)}</strong> / 45
          <br />
          Total <strong className="tabular-nums">{preview.total!.toFixed(1)}</strong> / 100 ·{' '}
          {preview.level && `Level ${preview.level.level} ${preview.level.name}`}
        </p>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">
          Evidence interpretation (0–{ASSISTED_MAX.evidenceInterpretation})
        </legend>
        <details className="text-sm">
          <summary className="min-h-11 cursor-pointer py-2">
            The student&apos;s labels, citations and notes
          </summary>
          <ul className="mt-2 space-y-1">
            {kase.claims.map((c) => {
              const w = attempt.claims[c.id];
              const l = labels[c.id];
              return (
                <li key={c.id}>
                  <strong>{c.id}</strong>: {l ? `${l.category} at ${l.confidence}%` : 'no label'}; cited{' '}
                  {w?.evidence.length ? w.evidence.join(', ') : 'nothing'}
                  {w?.note ? `; note: "${w.note}"` : ''}
                </li>
              );
            })}
          </ul>
        </details>
        <ul className="grid gap-2 text-sm md:grid-cols-2">
          {EVIDENCE_LEVELS.map((l) => (
            <li key={l.name} className="rounded-lg border border-rule p-3">
              <strong>
                {l.name} ({l.range})
              </strong>
              : {l.text}
            </li>
          ))}
        </ul>
        <label htmlFor={evId} className="block text-sm font-medium">
          Points awarded
        </label>
        <select
          id={evId}
          value={evidence}
          onChange={(e) => setEvidence(Number(e.target.value))}
          className="field"
        >
          {Array.from({ length: 11 }, (_, i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">
          Omissions ({ASSISTED_MAX.omissions} points, shared across the key&apos;s omissions)
        </legend>
        <div className="rounded-lg bg-parchment p-3 text-sm">
          <p className="font-medium">What the student listed</p>
          {attempt.omissions.filter((o) => o.trim()).length ? (
            <ol className="mt-1 list-decimal pl-5">
              {attempt.omissions
                .filter((o) => o.trim())
                .map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
            </ol>
          ) : (
            <p className="mt-1 text-ink-soft">Nothing.</p>
          )}
        </div>
        <p className="text-sm">Tick each omission in the key that the student&apos;s list matches.</p>
        {kase.omissions.map((o) => (
          <label key={o.id} className="flex min-h-11 items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4"
              checked={omissions.includes(o.id)}
              onChange={(e) =>
                setOmissions((xs) => (e.target.checked ? [...xs, o.id] : xs.filter((x) => x !== o.id)))
              }
            />
            <span>
              <strong>
                {o.id}
                {o.title ? `: ${o.title}` : ''}
              </strong>
              . {o.text}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">
          Focus reasoning (0–{ASSISTED_MAX.focusReasoning}): 1 point each, per focus claim
        </legend>
        {kase.focus_claims.map((cid) => {
          const work = attempt.focus[cid];
          return (
            <fieldset key={cid} className="rounded-lg border border-rule p-3">
              <legend className="px-1 font-semibold">{cid}</legend>
              <ul className="space-y-2">
                {FOCUS_CRITERIA.map((crit, k) => (
                  <li key={crit}>
                    <label className="flex min-h-11 items-start gap-3 text-sm">
                      <input
                        type="checkbox"
                        className="mt-1 size-4"
                        checked={focus[cid]?.[k] ?? false}
                        onChange={(e) =>
                          setFocus((f) => {
                            const row = [...(f[cid] ?? FOCUS_CRITERIA.map(() => false))];
                            row[k] = e.target.checked;
                            return { ...f, [cid]: row };
                          })
                        }
                      />
                      <span>
                        <strong>{crit[0]!.toUpperCase() + crit.slice(1)}.</strong>{' '}
                        <span className="text-ink-soft">
                          {work?.[FOCUS_FIELDS[k]!]?.trim()
                            ? `"${work[FOCUS_FIELDS[k]!]}"`
                            : 'The student wrote nothing here.'}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          );
        })}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">Decision quality (0–{ASSISTED_MAX.decisionQuality})</legend>
        <div className="space-y-1 rounded-lg bg-parchment p-3 text-sm">
          <p>
            <strong>Decision:</strong> {attempt.decision.finalChoice ?? 'none chosen'}
          </p>
          <p>
            <strong>Recommendation:</strong> {attempt.decision.recommendation || '—'}
          </p>
          <p>
            <strong>Risks:</strong> {attempt.decision.risks || '—'}
          </p>
          <p>
            <strong>Next steps:</strong> {attempt.decision.nextSteps || '—'}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {DECISION_CRITERIA.map((c) => (
            <DecisionSelect
              key={c.key}
              name={c.name}
              max={c.max}
              text={c.text}
              value={decision[c.key]}
              onChange={(v) => setDecision((d) => ({ ...d, [c.key]: v }))}
            />
          ))}
        </div>
      </fieldset>

      <div className="space-y-3 border-t border-rule pt-5">
        <label htmlFor={nameId} className="block text-sm font-medium">
          Your name (recorded when you confirm)
        </label>
        <input
          id={nameId}
          type="text"
          autoComplete="name"
          value={approver}
          onChange={(e) => setApprover(e.target.value)}
          className="field w-full max-w-md"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled={!named} onClick={() => save('confirmed')}>
            <CircleCheck aria-hidden="true" className="size-4" />{' '}
            {prior?.status === 'confirmed' ? 'Override and confirm' : 'Confirm marking'}
          </Button>
          <Button variant="secondary" onClick={() => save('provisional')}>
            Save as provisional
          </Button>
          <Button variant="quiet" onClick={onDone}>
            Close
          </Button>
          {!named && <p className="text-sm text-ink-soft">Enter your name to confirm.</p>}
        </div>
        <p role="status" className="text-sm font-medium text-verified-ink">
          {saved}
        </p>
        {prior?.status === 'confirmed' && (
          <Badge tone="strong">Confirmed marking is shown on the student&apos;s report</Badge>
        )}
      </div>
    </section>
  );
}

function DecisionSelect({
  name,
  max,
  text,
  value,
  onChange,
}: {
  name: string;
  max: number;
  text: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const hint = useId();
  return (
    <div className="rounded-lg border border-rule p-3">
      <label htmlFor={id} className="block text-sm font-semibold">
        {name} (0–{max})
      </label>
      <p id={hint} className="text-xs text-muted">
        Full marks: {text}
      </p>
      <select
        id={id}
        aria-describedby={hint}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="field mt-2"
      >
        {Array.from({ length: max + 1 }, (_, i) => (
          <option key={i} value={i}>
            {i}
          </option>
        ))}
      </select>
    </div>
  );
}
