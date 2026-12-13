import LiveCoach from './LiveCoach';
import { useRef, useState } from 'react';
import { Bot, Lock, Plus, Trash2, PanelRightOpen, X } from 'lucide-react';
import type { Case } from '../../domain/case';
import { categoryMeta } from '../../domain/categories';
import {
  isClaimComplete,
  isPushbackComplete,
  MAX_RECOMMENDATION_WORDS,
  wordCount,
} from '../../domain/attempt';
import {
  MAX_OMISSIONS,
  MAX_QUERIES,
  emptyClaim,
  emptyFocus,
  type Attempt,
  type FocusWork,
} from '../../state/attempts';
import { Markdown } from '../ui/Markdown';
import { Button } from '../ui/Button';
import { CategoryPicker } from '../case/CategoryPicker';
import { CategoryIcon } from '../case/CategoryIcon';
import { TONE_TEXT } from '../case/categoryTones';
import { ConfidenceSlider } from '../case/ConfidenceSlider';
import { EvidencePicker } from '../case/EvidencePicker';
import { EvidenceRoom } from '../case/EvidenceRoom';
import { MemoView } from '../case/MemoView';

export type StepProps = {
  kase: Case;
  attempt: Attempt;
  update: (fn: (a: Attempt) => void) => void;
  readOnly: boolean;
  goTo: (step: number) => void;
  auditClaim?: string;
  setAuditClaim: (claimId: string) => void;
};

const now = () => new Date().toISOString();
const inputCls = 'w-full rounded-lg border border-ink/30 bg-paper px-3 py-2 text-sm disabled:bg-parchment';
// Text boxes grow with their text where the browser supports field-sizing, so a read-only review shows answers in full.
const textCls = `${inputCls} min-h-[4.75rem] resize-y [field-sizing:content]`;

function Counter({ n, max }: { n: number; max: number }) {
  return (
    <span className={`text-xs tabular-nums ${n > max ? 'font-semibold text-contradicted' : 'text-muted'}`}>
      {n} / {max}
    </span>
  );
}

/* 1 · Brief */
export function BriefStep({ kase }: StepProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="card p-6">
        <p className="text-xs font-semibold text-muted">Decision question</p>
        <p className="font-display mt-1 text-xl">{kase.brief.question}</p>
        <p className="mt-4 text-sm">
          <strong>Your role.</strong> {kase.brief.role}
        </p>
        <Markdown className="mt-2 text-sm">{kase.brief.context_md}</Markdown>
      </div>
      <div className="space-y-4">
        <div className="card p-6">
          <h3 className="font-sans text-sm font-semibold">What you'll do</h3>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
            <li>Commit to a first decision before reading the memo.</li>
            <li>Audit each claim in the AI memo against the eight exhibits.</li>
            <li>Respond when the AI pushes back on your judgements.</li>
            <li>Name what the AI missed, reason through three focus claims, and decide.</li>
          </ol>
        </div>
        <p role="note" className="rounded-xl border border-gold-deep/40 bg-gold-pale/60 p-4 text-sm">
          The AI memo you'll audit contains a mix of sound and flawed claims. Your job is to judge which is
          which, with evidence.
        </p>
      </div>
    </div>
  );
}

/* 2 · Commit first */
export function CommitStep({ kase, attempt, update }: StepProps) {
  const [choice, setChoice] = useState<string | undefined>(undefined);
  const [confidence, setConfidence] = useState<number | undefined>(undefined);
  const locked = attempt.initial;
  if (locked) {
    return (
      <div className="card max-w-2xl p-6">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Lock aria-hidden="true" className="size-4 text-gold-deep" /> Initial decision locked
        </p>
        <p className="mt-3 text-base">
          {locked.decision} · {locked.confidence}% confident
        </p>
        <p className="mt-1 text-xs text-muted">
          Locked at {new Date(locked.lockedAt).toLocaleTimeString()}. You will compare it with your final
          decision in the report.
        </p>
      </div>
    );
  }
  return (
    <div className="card max-w-2xl space-y-6 p-6">
      <p className="text-sm text-ink-soft">
        Before you read the memo, record your first instinct. It locks when you submit it, so you can see
        later how far the evidence moved you.
      </p>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{kase.brief.question}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {kase.decision_options.map((opt) => (
            <label
              key={opt}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 border-rule bg-paper px-3 py-2 text-sm has-[:checked]:border-ink has-[:checked]:bg-parchment"
            >
              <input
                type="radio"
                name="initial-decision"
                value={opt}
                checked={choice === opt}
                onChange={() => setChoice(opt)}
                className="size-4 accent-[#1b1f3b]"
              />
              {opt}
            </label>
          ))}
        </div>
      </fieldset>
      <ConfidenceSlider value={confidence} onChange={setConfidence} label="How confident are you?" />
      <Button
        disabled={!choice || confidence === undefined}
        onClick={() =>
          update((a) => {
            a.initial = { decision: choice!, confidence: confidence!, lockedAt: now() };
          })
        }
      >
        <Lock aria-hidden="true" className="size-4" /> Lock my initial decision
      </Button>
    </div>
  );
}

/* 3 · AI memo */
export function MemoStep({ kase, goTo, setAuditClaim }: StepProps) {
  const [selected, setSelected] = useState<string | undefined>(undefined);
  const claim = kase.claims.find((c) => c.id === selected);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <MemoView memo={kase.memo_md} selected={selected} onSelect={setSelected} />
      <aside className="card h-fit p-5 text-sm" aria-live="polite">
        {claim ? (
          <>
            <p className="text-xs font-semibold text-muted">Claim {claim.id}</p>
            <p className="mt-1">{claim.text}</p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => {
                setAuditClaim(claim.id);
                goTo(3);
              }}
            >
              Audit {claim.id}
            </Button>
          </>
        ) : (
          <p className="text-ink-soft">Select a numbered claim in the memo to see it on its own.</p>
        )}
      </aside>
    </div>
  );
}

/* 4 · Audit, with the Evidence Room beside it */
export function AuditStep({ kase, attempt, update, readOnly, auditClaim, setAuditClaim }: StepProps) {
  const current = kase.claims.find((c) => c.id === auditClaim)?.id ?? kase.claims[0]!.id;
  const setCurrent = setAuditClaim;
  const drawer = useRef<HTMLDialogElement>(null);
  const locked = readOnly || !!attempt.pushbackItems;
  const idx = kase.claims.findIndex((c) => c.id === current);
  const claim = kase.claims[idx]!;
  const work = attempt.claims[claim.id] ?? emptyClaim();
  const set = (patch: Partial<typeof work>) =>
    update((a) => {
      a.claims[claim.id] = { ...(a.claims[claim.id] ?? emptyClaim()), ...patch };
    });
  const done = kase.claims.filter((c) => isClaimComplete(attempt.claims[c.id])).length;
  const room = (prefix: string) => (
    <EvidenceRoom
      idPrefix={prefix}
      exhibits={kase.sources}
      queriesLeft={MAX_QUERIES - attempt.queries.length}
      history={attempt.queries}
      onAsk={(question, answer) =>
        update((a) => {
          a.queries.push({ question, answer, at: now() });
        })
      }
    />
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        {locked && !readOnly && (
          <p role="note" className="rounded-lg border border-rule bg-parchment p-3 text-xs">
            Your audit is locked because pushback has started. Revisions happen in the Pushback step.
          </p>
        )}
        <nav aria-label="Claims">
          <p className="mb-2 text-xs text-muted">
            {done} of {kase.claims.length} claims judged
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {kase.claims.map((c) => {
              const complete = isClaimComplete(attempt.claims[c.id]);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => setCurrent(c.id)}
                    aria-label={`${c.id}, ${complete ? 'judged' : 'not judged yet'}`}
                    aria-current={c.id === current ? 'true' : undefined}
                    className={`min-h-11 min-w-11 rounded-md border px-2 text-xs font-semibold ${
                      c.id === current
                        ? 'border-gold-deep bg-gold-pale shadow-[0_0_0_3px_rgba(201,162,39,0.3)]'
                        : complete
                          ? 'border-ink/40 bg-paper'
                          : 'border-dashed border-ink/30 bg-paper text-ink-soft'
                    }`}
                  >
                    {c.id}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <article className="card space-y-5 p-6" aria-labelledby="claim-heading">
          <div>
            <h3 id="claim-heading" className="font-sans text-xs font-semibold text-muted">
              Claim {claim.id}
            </h3>
            <p className="font-display mt-1 text-lg">{claim.text}</p>
          </div>
          <fieldset disabled={locked} className="space-y-5">
            <CategoryPicker helper value={work.category} onChange={(category) => set({ category })} />
            <ConfidenceSlider
              value={work.confidence}
              onChange={(confidence) => set({ confidence })}
              disabled={locked}
            />
            <EvidencePicker
              exhibits={kase.sources}
              value={work.evidence}
              onChange={(evidence) => set({ evidence })}
              nudge={work.category !== undefined && work.evidence.length === 0}
            />
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor="claim-note" className="text-sm font-semibold">
                  Note <span className="font-normal text-muted">(optional)</span>
                </label>
                <Counter n={work.note.length} max={280} />
              </div>
              <textarea
                id="claim-note"
                rows={2}
                maxLength={280}
                value={work.note}
                onChange={(e) => set({ note: e.target.value })}
                className={`mt-1 ${textCls}`}
              />
            </div>
          </fieldset>
          <div className="flex justify-between gap-2">
            <Button
              variant="secondary"
              disabled={idx === 0}
              onClick={() => setCurrent(kase.claims[idx - 1]!.id)}
            >
              Previous claim
            </Button>
            <Button
              variant="secondary"
              disabled={idx === kase.claims.length - 1}
              onClick={() => setCurrent(kase.claims[idx + 1]!.id)}
            >
              Next claim
            </Button>
          </div>
        </article>

        <Button variant="secondary" className="w-full lg:hidden" onClick={() => drawer.current?.showModal()}>
          <PanelRightOpen aria-hidden="true" className="size-4" /> Open the Evidence Room
        </Button>
      </div>

      <div className="hidden lg:block">
        <div className="sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-xl">
          {room('ev-side')}
        </div>
      </div>

      <dialog
        ref={drawer}
        aria-label="Evidence Room"
        className="m-0 ml-auto h-full max-h-none w-full max-w-xl bg-parchment p-3 backdrop:bg-ink/40 lg:hidden"
      >
        <div className="mb-2 flex justify-end">
          <Button variant="secondary" onClick={() => drawer.current?.close()}>
            <X aria-hidden="true" className="size-4" /> Close
          </Button>
        </div>
        {room('ev-drawer')}
      </dialog>
    </div>
  );
}

/* 5 · Evidence Room */
export function EvidenceStep({ kase, attempt, update, goTo }: StepProps) {
  const uncited = kase.claims.filter((c) => {
    const w = attempt.claims[c.id];
    return w?.category !== undefined && w.evidence.length === 0;
  });
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <EvidenceRoom
        idPrefix="ev-full"
        heading="Exhibits and questions"
        exhibits={kase.sources}
        queriesLeft={MAX_QUERIES - attempt.queries.length}
        history={attempt.queries}
        onAsk={(question, answer) =>
          update((a) => {
            a.queries.push({ question, answer, at: now() });
          })
        }
      />
      <aside className="card h-fit p-5 text-sm">
        <h3 className="font-sans text-sm font-semibold">Judgements without cited evidence</h3>
        {uncited.length === 0 ? (
          <p className="mt-2 text-ink-soft">Every judgement cites at least one exhibit.</p>
        ) : (
          <>
            <ul className="mt-2 space-y-1">
              {uncited.map((c) => (
                <li key={c.id}>
                  <strong>{c.id}</strong>: judged {attempt.claims[c.id]?.category}, no exhibit cited
                </li>
              ))}
            </ul>
            {!attempt.pushbackItems && (
              <Button variant="quiet" className="mt-2 px-0" onClick={() => goTo(3)}>
                Back to the audit
              </Button>
            )}
          </>
        )}
      </aside>
    </div>
  );
}

/* 6 · Pushback */
export function PushbackStep({ kase, attempt, update, readOnly }: StepProps) {
  const items = attempt.pushbackItems ?? [];
  if (items.length === 0) {
    return (
      <div className="card max-w-2xl p-6 text-sm">
        You accepted every claim as Verified, so the AI has nothing to push back on. Continue to the next
        step.
      </div>
    );
  }
  return (
    <ol className="space-y-6">
      {items.map((item) => {
        const claim = kase.claims.find((c) => c.id === item.claimId)!;
        const before = attempt.claims[claim.id]!;
        const r = attempt.pushback[claim.id] ?? { reason: '', revised: {}, at: now() };
        const set = (patch: Partial<typeof r>) =>
          update((a) => {
            a.pushback[claim.id] = {
              ...(a.pushback[claim.id] ?? { reason: '', revised: {}, at: now() }),
              ...patch,
              at: now(),
            };
          });
        return (
          <li key={claim.id} className="card space-y-4 p-6">
            <div>
              <p className="text-xs font-semibold text-muted">Claim {claim.id}</p>
              <p className="font-display mt-1 text-lg">{claim.text}</p>
              <p className="mt-2 text-sm">
                Your judgement:{' '}
                <CategoryIcon
                  id={before.category!}
                  className={`inline size-4 align-[-0.15em] ${TONE_TEXT[before.category!]}`}
                />{' '}
                <strong>{categoryMeta(before.category!).label}</strong>, {before.confidence}% confident
              </p>
            </div>
            <figure className="on-dark rounded-xl bg-basalt p-4 text-parchment">
              <figcaption className="flex items-center gap-2 text-xs text-gold">
                <Bot aria-hidden="true" className="size-4" /> The AI consultant responds
              </figcaption>
              <blockquote className="mt-2 text-sm leading-6">{item.line}</blockquote>
              {claim.pushback.draft && (
                <p className="mt-2 text-xs text-parchment">
                  Draft line written for this build; awaiting faculty review.
                </p>
              )}
            </figure>
            <fieldset disabled={readOnly} className="space-y-4">
              <legend className="text-sm font-semibold">Hold or revise?</legend>
              <div className="flex flex-wrap gap-2">
                {(['hold', 'revise'] as const).map((choice) => (
                  <label
                    key={choice}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 border-rule bg-paper px-4 py-2 text-sm has-[:checked]:border-ink has-[:checked]:bg-parchment"
                  >
                    <input
                      type="radio"
                      name={`pb-${claim.id}`}
                      checked={r.choice === choice}
                      onChange={() => set({ choice })}
                      className="size-4 accent-[#1b1f3b]"
                    />
                    {choice === 'hold' ? 'Hold my judgement' : 'Revise my judgement'}
                  </label>
                ))}
              </div>
              {r.choice === 'revise' && (
                <div className="space-y-4 rounded-lg border border-rule p-4">
                  <CategoryPicker
                    legend="Revised judgement"
                    value={r.revised.category}
                    onChange={(category) => set({ revised: { ...r.revised, category } })}
                  />
                  <ConfidenceSlider
                    label="Revised confidence"
                    value={r.revised.confidence}
                    onChange={(confidence) => set({ revised: { ...r.revised, confidence } })}
                  />
                </div>
              )}
              <div>
                <div className="flex items-baseline justify-between">
                  <label htmlFor={`pb-reason-${claim.id}`} className="text-sm font-semibold">
                    Your reason, in one line
                  </label>
                  <Counter n={r.reason.length} max={160} />
                </div>
                <textarea
                  id={`pb-reason-${claim.id}`}
                  rows={2}
                  value={r.reason}
                  maxLength={160}
                  onChange={(e) => set({ reason: e.target.value })}
                  className={`mt-1 ${textCls}`}
                />
              </div>
            </fieldset>
            {!readOnly && r.reason.trim() && <LiveCoach claim={claim.text} reason={r.reason} />}
            {isPushbackComplete(r) && <p className="text-xs text-verified-ink">Response recorded.</p>}
          </li>
        );
      })}
    </ol>
  );
}

/* 7 · What did the AI miss? */
export function MissedStep({ attempt, update, readOnly }: StepProps) {
  const items = attempt.omissions.length ? attempt.omissions : [''];
  const set = (i: number, v: string) =>
    update((a) => {
      const next = a.omissions.length ? [...a.omissions] : [''];
      next[i] = v;
      a.omissions = next;
    });
  return (
    <div className="card max-w-2xl space-y-4 p-6">
      <p className="text-sm text-ink-soft">
        List up to {MAX_OMISSIONS} important points the memo left out: risks, terms or facts in the exhibits
        that a board should hear.
      </p>
      <ol className="space-y-2">
        {items.map((v, i) => (
          <li key={i} className="flex items-start gap-2">
            <label htmlFor={`missed-${i}`} className="w-6 pt-2 text-sm font-semibold">
              {i + 1}.<span className="sr-only"> Missing point</span>
            </label>
            <textarea
              id={`missed-${i}`}
              rows={2}
              value={v}
              maxLength={240}
              disabled={readOnly}
              onChange={(e) => set(i, e.target.value)}
              className={textCls}
            />
            {items.length > 1 && !readOnly && (
              <Button
                variant="quiet"
                aria-label={`Remove point ${i + 1}`}
                onClick={() =>
                  update((a) => {
                    a.omissions = a.omissions.filter((_, j) => j !== i);
                  })
                }
              >
                <Trash2 aria-hidden="true" className="size-4" />
              </Button>
            )}
          </li>
        ))}
      </ol>
      {items.length < MAX_OMISSIONS && !readOnly && (
        <Button
          variant="secondary"
          onClick={() =>
            update((a) => {
              a.omissions = [...(a.omissions.length ? a.omissions : ['']), ''];
            })
          }
        >
          <Plus aria-hidden="true" className="size-4" /> Add a point
        </Button>
      )}
    </div>
  );
}

/* 8 · Focus reasoning */
const FOCUS_PROMPTS: { key: keyof FocusWork; label: string }[] = [
  { key: 'assumption', label: 'Hidden assumption' },
  { key: 'argument', label: 'Argument' },
  { key: 'counterargument', label: 'Counterargument' },
  { key: 'limitation', label: 'Limitation' },
];

export function FocusStep({ kase, attempt, update, readOnly }: StepProps) {
  return (
    <ol className="space-y-6">
      {kase.focus_claims.map((id) => {
        const claim = kase.claims.find((c) => c.id === id)!;
        const f = attempt.focus[id] ?? emptyFocus();
        return (
          <li key={id} className="card p-6">
            <p className="text-xs font-semibold text-muted">Focus claim {id}</p>
            <p className="font-display mt-1 text-lg">{claim.text}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {FOCUS_PROMPTS.map((p) => (
                <div key={p.key}>
                  <div className="flex items-baseline justify-between">
                    <label htmlFor={`focus-${id}-${p.key}`} className="text-sm font-semibold">
                      {p.label}
                    </label>
                    <Counter n={f[p.key].length} max={300} />
                  </div>
                  <textarea
                    id={`focus-${id}-${p.key}`}
                    rows={3}
                    maxLength={300}
                    disabled={readOnly}
                    value={f[p.key]}
                    onChange={(e) =>
                      update((a) => {
                        a.focus[id] = { ...(a.focus[id] ?? emptyFocus()), [p.key]: e.target.value };
                      })
                    }
                    className={`mt-1 ${textCls}`}
                  />
                </div>
              ))}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* 9 · Decision */
export function DecisionStep({ kase, attempt, update, readOnly }: StepProps) {
  const d = attempt.decision;
  const words = wordCount(d.recommendation);
  const set = (patch: Partial<typeof d>) =>
    update((a) => {
      a.decision = { ...a.decision, ...patch };
    });
  return (
    <div className="card max-w-3xl space-y-6 p-6">
      {attempt.initial && (
        <p className="text-xs text-muted">
          Your locked initial decision: {attempt.initial.decision}, {attempt.initial.confidence}% confident.
        </p>
      )}
      <fieldset disabled={readOnly}>
        <legend className="mb-2 text-sm font-semibold">Final decision</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {kase.decision_options.map((opt) => (
            <label
              key={opt}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 border-rule bg-paper px-3 py-2 text-sm has-[:checked]:border-ink has-[:checked]:bg-parchment"
            >
              <input
                type="radio"
                name="final-decision"
                checked={d.finalChoice === opt}
                onChange={() => set({ finalChoice: opt })}
                className="size-4 accent-[#1b1f3b]"
              />
              {opt}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="rec" className="text-sm font-semibold">
            Recommendation to the board
          </label>
          <span
            className={`text-xs tabular-nums ${words > MAX_RECOMMENDATION_WORDS ? 'font-semibold text-contradicted' : 'text-muted'}`}
          >
            {words} / {MAX_RECOMMENDATION_WORDS} words
          </span>
        </div>
        <textarea
          id="rec"
          rows={6}
          disabled={readOnly}
          value={d.recommendation}
          aria-invalid={words > MAX_RECOMMENDATION_WORDS}
          onChange={(e) => set({ recommendation: e.target.value })}
          className={`mt-1 ${textCls}`}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="risks" className="text-sm font-semibold">
            Risks and trade-offs
          </label>
          <textarea
            id="risks"
            rows={4}
            maxLength={600}
            disabled={readOnly}
            value={d.risks}
            onChange={(e) => set({ risks: e.target.value })}
            className={`mt-1 ${textCls}`}
          />
        </div>
        <div>
          <label htmlFor="next" className="text-sm font-semibold">
            Next steps
          </label>
          <textarea
            id="next"
            rows={4}
            maxLength={600}
            disabled={readOnly}
            value={d.nextSteps}
            onChange={(e) => set({ nextSteps: e.target.value })}
            className={`mt-1 ${textCls}`}
          />
        </div>
      </div>
      <ConfidenceSlider
        label="Final confidence"
        value={d.confidence}
        onChange={(confidence) => set({ confidence })}
        disabled={readOnly}
      />
    </div>
  );
}
