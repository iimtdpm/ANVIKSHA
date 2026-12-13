import Inquiry from './Inquiry';
import { Share, adjusted, exclusions } from './ReviewTools';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronDown, Download, Printer } from 'lucide-react';
import { useAttempt } from '../state/useAttempt';
import { useAttempts } from '../state/attempts';
import { useAnyCase } from '../content/cases/usePlayableCase';
import { pushbackEffects, EFFECT_LABEL, outcomeLabel, scoreFor, templateFeedback } from '../domain/scoring';
import { RELIANCE_THRESHOLD, ENGINE_VERSION, type ScoredClaim } from '../engine/kasauti-scoring';
import type { Case, CategoryId } from '../domain/case';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { CategoryIcon } from '../components/case/CategoryIcon';
import { TONE_TEXT } from '../components/case/categoryTones';
import { TouchstoneBar } from '../components/charts/TouchstoneBar';
import { STATUS_TEXT } from '../components/charts/status';
import { MeterBar } from '../components/charts/MeterBar';
import { RelianceQuadrant } from '../components/charts/RelianceQuadrant';
import { BandChart } from '../components/charts/BandChart';
import { usePageTitle } from '../lib/usePageTitle';
import { InlineMarkdown } from '../components/ui/Markdown';

const f1 = (x: number) => (Math.round(x * 10) / 10).toFixed(1);
const pts = (x: number) => Math.round(x * 100);

export default function Report() {
  const { attemptId } = useParams();
  const attempt = useAttempt(attemptId);
  const original = useAnyCase(attempt?.caseId);
  const kase = original && !attempt?.synthetic ? adjusted(original, exclusions(original.id)) : original;
  usePageTitle('Kasauti Score report');

  if (!attempt || !kase) {
    return (
      <section className="container-content py-24">
        <h1 className="text-2xl">Report not found</h1>
        <p className="mt-4 max-w-prose">
          Attempts are stored only in the browser where they were made. This browser has no attempt with that
          link.
        </p>
        <p className="mt-6">
          <Link to="/" className="underline">
            Return to the home page
          </Link>
        </p>
      </section>
    );
  }
  if (!attempt.submittedAt) {
    return (
      <section className="container-content py-24">
        <h1 className="text-2xl">This attempt is not submitted yet</h1>
        <p className="mt-6">
          <Link to={`/play/${kase.id}`} className="underline">
            Continue the attempt
          </Link>
        </p>
      </section>
    );
  }
  return <ReportBody kase={kase} attemptId={attempt.id} />;
}

function ReportBody({ kase, attemptId }: { kase: Case; attemptId: string }) {
  const attempt = useAttempt(attemptId)!;
  const update = useAttempts((s) => s.update);
  const result = useMemo(() => scoreFor(kase, attempt), [kase, attempt]);
  const feedback = useMemo(() => templateFeedback(kase, result), [kase, result]);
  const effects = useMemo(() => pushbackEffects(kase, attempt), [kase, attempt]);
  const d = result.diagnostics;
  const assisted = result.assisted;

  const download = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            engineVersion: ENGINE_VERSION,
            caseId: kase.id,
            synthetic: !!attempt.synthetic,
            attempt,
            result,
          },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anviksha-${kase.id}-${attempt.id}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const gapText =
    Math.abs(d.gap) < 0.005
      ? 'Your mean confidence matched your accuracy.'
      : `You were ${d.gap > 0 ? 'overconfident' : 'underconfident'} by ${Math.abs(pts(d.gap))} points: mean confidence ${pts(d.meanConfidence)}%, accuracy ${pts(d.accuracy)}%.`;
  const discText =
    d.discriminationDiff === null
      ? d.accuracy === 1
        ? 'Not defined: every claim matched the key, so there is nothing to compare.'
        : 'Not defined: no claim matched the key exactly.'
      : `Your confidence was ${Math.abs(pts(d.discriminationDiff))} points ${d.discriminationDiff >= 0 ? 'higher' : 'lower'} on the claims you got right than on those you got wrong.`;

  return (
    <article className="container-content relative py-10">
      <span
        aria-hidden="true"
        className="font-deva pointer-events-none absolute right-6 top-2 select-none text-[9rem] leading-none text-ink/[0.04]"
      >
        अ
      </span>
      <header className="max-w-3xl">
        <p className="text-xs font-semibold text-muted">Kasauti Score report</p>
        <h1 className="mt-1 text-2xl md:text-3xl">{kase.title}</h1>
        <p className="mt-2 text-sm text-ink-soft">
          {attempt.alias} · class {attempt.classCode} · submitted{' '}
          {new Date(attempt.submittedAt!).toLocaleString()}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {attempt.synthetic && (
            <Badge tone="amber">
              Demo attempt: a synthetic student from the engine tests, not a real student
            </Badge>
          )}
          {kase.illustrative && <Badge>Fictional, illustrative case</Badge>}
          {!kase.verified && <Badge tone="amber">Answer key pending faculty verification</Badge>}
        </div>
      </header>

      <section aria-labelledby="headline" className="mt-8">
        <h2 id="headline" className="sr-only">
          Headline
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card p-5">
            <p className="text-xs font-semibold text-muted">Automatic, scored by the engine</p>
            <p className="mt-1 text-3xl font-semibold">
              {f1(result.automatic.total)}
              <span className="text-base font-normal text-muted"> / 55</span>
            </p>
          </div>
          <div className="card p-5">
            <p className="text-xs font-semibold text-muted">Assisted, faculty rubric</p>
            {assisted ? (
              <>
                <p className="mt-1 text-3xl font-semibold">
                  {f1(assisted.total)}
                  <span className="text-base font-normal text-muted"> / 45</span>
                </p>
                <p className="mt-2">
                  <Badge tone={assisted.status === 'confirmed' ? 'strong' : 'amber'}>
                    {assisted.status === 'illustrative'
                      ? 'Illustrative marking, not a faculty grade'
                      : assisted.status === 'provisional'
                        ? 'Provisional until faculty confirm'
                        : 'Confirmed by faculty'}
                  </Badge>
                </p>
              </>
            ) : (
              <>
                <p className="mt-1 text-xl font-semibold">Pending faculty review</p>
                <p className="mt-2 text-xs text-ink-soft">
                  Your instructor marks these 45 points from the rubric. Faculty may consult provisional
                  suggestions before marking.
                </p>
              </>
            )}
          </div>
          <div className="card p-5">
            <p className="text-xs font-semibold text-muted">Total and level</p>
            {result.total !== null && result.level ? (
              <>
                <p className="mt-1 text-3xl font-semibold">
                  {f1(result.total)}
                  <span className="text-base font-normal text-muted"> / 100</span>
                </p>
                <p className="mt-1 text-sm">
                  Level {result.level.level}, {result.level.name}
                  {assisted && assisted.status !== 'confirmed' && (
                    <span className="text-ink-soft"> ({STATUS_TEXT[assisted.status]})</span>
                  )}
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-soft">
                Shown once the assisted points exist. A total without them would mislead.
              </p>
            )}
          </div>
        </div>
        <div className="card mt-4 p-5">
          <TouchstoneBar
            automatic={result.automatic.total}
            assisted={assisted ? assisted.total : null}
            status={assisted?.status}
          />
        </div>
      </section>

      <section aria-labelledby="dimensions" className="mt-10">
        <h2 id="dimensions" className="text-xl">
          Five dimensions
        </h2>
        <details className="my-3 text-sm">
          <summary className="cursor-pointer font-semibold">How evidence earns 15 automatic points</summary>
          <p>
            Coverage is the share of required sources you selected. Precision is the share of your selections
            that were required. Each is worth five points averaged across claims with decisive evidence. A
            wrong trust direction halves both on that claim. On credibility checks, only a complete selection
            of the required strong sources passes. Faculty assess interpretation separately.
          </p>
        </details>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {result.dimensions.map((dim) => (
            <div key={dim.id} className="card p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-base">{dim.name}</h3>
                <p className="text-sm tabular-nums">
                  {dim.score === null ? <span className="text-muted">pending</span> : f1(dim.score)}
                  <span className="text-muted"> / {dim.max}</span>
                </p>
              </div>
              <div className="mt-2">
                <MeterBar value={dim.score} max={dim.max} label={dim.name} />
              </div>
              <details className="mt-3 text-xs">
                <summary className="cursor-pointer font-medium text-indigo-800">Breakdown</summary>
                <ul className="mt-3 space-y-1.5 text-xs">
                  {dim.parts.map((p) => (
                    <li key={p.id} className="flex items-baseline justify-between gap-3">
                      <span>
                        {p.name}{' '}
                        <span className="text-muted">
                          (
                          {p.scoredBy === 'code'
                            ? 'engine'
                            : assisted
                              ? STATUS_TEXT[assisted.status]
                              : 'faculty'}
                          )
                        </span>
                      </span>
                      <span className="tabular-nums">
                        {p.score === null ? 'pending' : f1(p.score)} / {p.max}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="reliance" className="mt-10">
        <h2 id="reliance" className="text-xl">
          Reliance profile: {d.profile}
        </h2>
        <p className="mt-1 max-w-prose text-sm text-ink-soft">
          Over-trust is accepting a flawed claim; under-trust is rejecting a sound one. These diagnostics
          describe this round only. Ten claims give a noisy estimate of calibration.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="card p-5">
            <RelianceQuadrant
              over={d.overTrust}
              under={d.underTrust}
              profile={d.profile}
              threshold={RELIANCE_THRESHOLD}
            />
          </div>
          <div className="card space-y-4 p-5">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="font-semibold">Over-trust</dt>
                <dd>
                  {d.overTrust.n} of {d.overTrust.d} flawed claims accepted
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Under-trust</dt>
                <dd>
                  {d.underTrust.n} of {d.underTrust.d} sound claims rejected
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Calibration gap</dt>
                <dd>{gapText}</dd>
              </div>
              <div>
                <dt className="font-semibold">Discrimination</dt>
                <dd>{discText}</dd>
              </div>
              <div>
                <dt className="font-semibold">Brier score (diagnostic)</dt>
                <dd>
                  {d.brier.toFixed(3)}. Lower is better; 0 is perfect. It is shown for reflection and is not
                  part of the score.
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <details className="card mt-4 p-5">
          <summary className="cursor-pointer font-semibold">Accuracy by confidence band</summary>
          <div className="mt-3">
            <BandChart bands={d.bands} />
          </div>
        </details>
      </section>

      <section aria-labelledby="pushback-effect" className="mt-10 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 id="pushback-effect" className="text-lg">
            Pushback effect
          </h2>
          {effects.length === 0 ? (
            <p className="mt-2 text-sm">No claim was selected for pushback in this attempt.</p>
          ) : (
            <ul className="mt-3 space-y-3 text-sm">
              {effects.map((e) => (
                <li key={e.claimId} className="border-l-2 border-gold pl-3">
                  <p className="font-semibold">
                    {e.claimId}: {EFFECT_LABEL[e.effect]}
                  </p>
                  <p className="text-ink-soft">
                    The AI defended a {e.defends} claim. You chose to{' '}
                    {e.choice === 'revise' ? 'revise' : 'hold'}: {e.before.category} {e.before.confidence}% →{' '}
                    {e.after.category} {e.after.confidence}%.
                  </p>
                  {e.reason && <p className="mt-1 italic">“{e.reason}”</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h2 className="text-lg">Commit first, then compare</h2>
          <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs font-semibold text-muted">Before reading the memo</dt>
              <dd className="mt-1 font-semibold">{attempt.initial?.decision ?? '—'}</dd>
              <dd>{attempt.initial ? `${attempt.initial.confidence}% confident` : ''}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">After the audit</dt>
              <dd className="mt-1 font-semibold">{attempt.decision.finalChoice ?? '—'}</dd>
              <dd>
                {attempt.decision.confidence !== undefined ? `${attempt.decision.confidence}% confident` : ''}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-ink-soft">
            {attempt.initial?.decision === attempt.decision.finalChoice
              ? 'Your decision did not change. Ask whether the evidence confirmed it or you anchored on it.'
              : 'Your decision changed after you examined the evidence.'}
          </p>
        </div>
      </section>

      {!attempt.synthetic && exclusions(kase.id).length > 0 && (
        <p>Withdrawn from automatic scoring: {exclusions(kase.id).join(', ')}</p>
      )}
      <ClaimReview kase={kase} claims={result.claims} />

      <section aria-labelledby="feedback" className="card mt-10 p-6">
        <h2 id="feedback" className="text-lg">
          Feedback
        </h2>
        <p className="mt-1 text-xs text-ink-soft">
          Demo Mode: written by fixed rules from the answer key and your diagnostics. No AI wrote it.
        </p>
        <h3 className="mt-4 text-base">Strength</h3>
        <p className="prose-reading mt-1">{feedback.strength}</p>
        <h3 className="mt-4 text-base">Improve</h3>
        <ul className="prose-reading mt-1 list-disc space-y-2 pl-5">
          {feedback.improve.map((t) => (
            <li key={t}>
              <InlineMarkdown>{t}</InlineMarkdown>
            </li>
          ))}
        </ul>
        <h3 className="mt-4 text-base">Next challenge</h3>
        <p className="prose-reading mt-1">{feedback.next}</p>
      </section>

      {!attempt.synthetic && kase.id === 'sahyadri-valley-fpo' && (
        <Inquiry claim="C4" reflect reason={attempt.decision.recommendation} />
      )}
      {!attempt.synthetic && <Share attempt={attempt} />}
      <section aria-labelledby="reflection" className="card mt-6 p-6">
        <h2 id="reflection" className="text-lg">
          Reflection
        </h2>
        <label htmlFor="reflection-text" className="mt-2 block text-sm">
          Which claim fooled you, and what cue did you miss?
        </label>
        {attempt.synthetic ? (
          <p className="mt-2 text-sm text-ink-soft">
            This is the demo attempt, so the reflection box is not editable here. Try the case yourself to
            write one.
          </p>
        ) : (
          <>
            <textarea
              id="reflection-text"
              value={attempt.reflection}
              maxLength={1000}
              rows={4}
              onChange={(e) =>
                update(attempt.id, (a) => {
                  a.reflection = e.target.value;
                })
              }
              className="mt-2 w-full rounded-lg border border-rule bg-paper p-3 text-sm"
            />
            <p className="text-xs text-ink-soft">Saved in this browser as you type.</p>
          </>
        )}
      </section>

      <div className="no-print mt-8 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer aria-hidden="true" className="size-4" /> Print or save as PDF
        </Button>
        <Button variant="secondary" onClick={download}>
          <Download aria-hidden="true" className="size-4" /> Download JSON
        </Button>
        <Link
          to={`/review/${attempt.id}`}
          className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium underline"
        >
          Step through the answers (read-only)
        </Link>
        <Link
          to={`/play/${kase.id}`}
          className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium underline"
        >
          {attempt.synthetic ? 'Try it yourself' : 'Back to the case'}
        </Link>
      </div>
      <p className="mt-6 text-xs text-muted">
        Scored by kasauti-scoring.js version {ENGINE_VERSION}. The 55 automatic points come only from this
        engine and the faculty answer key.
      </p>
    </article>
  );
}

function Label({ id }: { id?: CategoryId }) {
  if (!id) return <span className="text-muted">none</span>;
  return (
    <span className={`inline-flex items-center gap-1 font-medium ${TONE_TEXT[id]}`}>
      <CategoryIcon id={id} />
      {id}
    </span>
  );
}

function ClaimReview({ kase, claims }: { kase: Case; claims: ScoredClaim[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const all = claims.every((c) => open[c.id]);
  return (
    <section aria-labelledby="claim-review" className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="claim-review" className="text-xl">
          Claim by claim
        </h2>
        <Button
          variant="quiet"
          className="no-print"
          onClick={() => setOpen(Object.fromEntries(claims.map((c) => [c.id, !all])))}
        >
          {all ? 'Hide all explanations' : 'Reveal all explanations'}
        </Button>
      </div>
      <div
        className="card relative mt-4 overflow-x-auto"
        role="region"
        aria-label="Claim-by-claim review"
        tabIndex={0}
      >
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-rule text-xs text-muted">
              <th scope="col" className="min-w-[15rem] p-3">
                Claim
              </th>
              <th scope="col" className="p-3">
                Your label
              </th>
              <th scope="col" className="p-3">
                Key
              </th>
              <th scope="col" className="p-3">
                Outcome
              </th>
              <th scope="col" className="p-3">
                Decisive evidence
              </th>
              <th scope="col" className="p-3">
                Weak-source trap
              </th>
              <th scope="col" className="p-3">
                <span className="sr-only">Explanation</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {claims.map((c) => {
              const k = kase.claims.find((x) => x.id === c.id)!;
              const isOpen = !!open[c.id];
              return (
                <ClaimRows
                  key={c.id}
                  c={c}
                  text={k.text}
                  explanation={k.explanation}
                  detail={k.decisive_detail}
                  isOpen={isOpen}
                  toggle={() => setOpen((o) => ({ ...o, [c.id]: !o[c.id] }))}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ClaimRows({
  c,
  text,
  explanation,
  detail,
  isOpen,
  toggle,
}: {
  c: ScoredClaim;
  text: string;
  explanation: string;
  detail?: string;
  isOpen: boolean;
  toggle: () => void;
}) {
  const rowId = `explain-${c.id}`;
  return (
    <>
      <tr className="border-b border-rule/70 align-top">
        <th scope="row" className="p-3 font-normal">
          <span className="font-semibold">{c.id}</span>
          <span className="mt-0.5 block max-w-xs text-xs text-ink-soft">{text}</span>
        </th>
        <td className="p-3">
          <Label id={c.label} />
          <span className="block text-xs tabular-nums text-ink-soft">{pts(c.confidence)}%</span>
        </td>
        <td className="p-3">
          <Label id={c.key} />
        </td>
        <td className="p-3">
          <span
            className={
              c.outcome === 'correct'
                ? 'font-semibold text-verified-ink'
                : c.outcome === 'near-miss'
                  ? 'font-semibold'
                  : 'font-semibold text-contradicted'
            }
          >
            {outcomeLabel[c.outcome]}
          </span>
        </td>
        <td className="p-3 text-xs">
          {c.decisiveSources.length === 0 ? (
            'None exists (claim is unsupported)'
          ) : (
            <>
              <strong>Required · {c.decisiveSources.join(', ')}</strong>
              <span className="block">
                Coverage {Math.round(100 * c.coverage)}% · Precision {Math.round(100 * c.precision)}%
              </span>
            </>
          )}
          {c.cited.length > 0 && <span className="block text-ink-soft">You cited {c.cited.join(', ')}</span>}
        </td>
        <td className="p-3 text-xs">{!c.isTrap ? '—' : c.trapPassed ? 'Avoided' : 'Check citations'}</td>
        <td className="no-print p-3">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={isOpen}
            aria-controls={rowId}
            className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-xs font-medium underline"
          >
            Why
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
            <span className="sr-only"> the key for {c.id}</span>
          </button>
        </td>
      </tr>
      <tr id={rowId} hidden={!isOpen} className="print-show border-b border-rule/70 bg-parchment/60">
        <td colSpan={7} className="p-4">
          <div className="reveal prose-reading max-w-4xl text-sm">
            <p>
              <span className="font-semibold">Faculty explanation: </span>
              <InlineMarkdown>{explanation}</InlineMarkdown>
            </p>
            {detail && <p className="mt-1 text-xs text-ink-soft">Decisive detail: {detail}</p>}
          </div>
        </td>
      </tr>
    </>
  );
}
