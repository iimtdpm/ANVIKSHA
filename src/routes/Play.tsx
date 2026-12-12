import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Check, Clock, Send } from 'lucide-react';
import { usePlayableCase, useAnyCase } from '../content/cases/usePlayableCase';
import { useAttempts, type Attempt } from '../state/attempts';
import { useAttempt } from '../state/useAttempt';
import type { Case } from '../domain/case';
import { usePageTitle } from '../lib/usePageTitle';
import { Loading } from '../components/layout/Loading';
import { STEPS, canAdvance, canSubmit } from '../domain/attempt';
import { selectPushback } from '../domain/pushback';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import {
  AuditStep,
  BriefStep,
  CommitStep,
  DecisionStep,
  EvidenceStep,
  FocusStep,
  MemoStep,
  MissedStep,
  PushbackStep,
  type StepProps,
} from '../components/play/Steps';

const STEP_COMPONENTS = [
  BriefStep,
  CommitStep,
  MemoStep,
  AuditStep,
  EvidenceStep,
  PushbackStep,
  MissedStep,
  FocusStep,
  DecisionStep,
];

function Elapsed({ since }: { since: string }) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    const h = window.setInterval(() => setT(Date.now()), 1000);
    return () => window.clearInterval(h);
  }, []);
  const s = Math.max(0, Math.floor((t - Date.parse(since)) / 1000));
  return (
    <span className="tabular-nums" aria-label={`Elapsed time ${Math.floor(s / 60)} minutes`}>
      {String(Math.floor(s / 60)).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}
    </span>
  );
}

function CaseNotFound() {
  return (
    <section className="container-content py-24">
      <h1 className="text-2xl">Case not found</h1>
      <p className="mt-4 max-w-prose">
        This case is not available to students. Cases appear here once they are bundled with the app or
        published from the Case Studio in this browser.
      </p>
      <p className="mt-6">
        <Link to="/" className="underline">
          Return to the home page
        </Link>
      </p>
    </section>
  );
}

/** The student's own attempt: resumes the current one for this case, or starts one. */
export default function Play() {
  const { caseId } = useParams();
  const kase = usePlayableCase(caseId);
  const start = useAttempts((s) => s.start);
  const attemptId = useAttempts((s) => (kase ? s.current[kase.id] : undefined));
  const attempt = useAttempts((s) => (attemptId ? s.attempts[attemptId] : undefined));
  usePageTitle(kase ? `Inquiry Loop: ${kase.title}` : 'Case not found');
  useEffect(() => {
    if (kase) start(kase.id);
  }, [kase, start]);
  if (!kase) return <CaseNotFound />;
  // The attempt is created in the effect above; hold the page's height until it exists.
  if (!attempt) return <Loading />;
  return <Inquiry kase={kase} attempt={attempt} />;
}

/** Read-only stepping through a submitted attempt, including the judge demo attempt. */
export function Review() {
  const { attemptId } = useParams();
  const attempt = useAttempt(attemptId);
  const kase = useAnyCase(attempt?.caseId);
  usePageTitle('Review an attempt');
  if (!attempt || !kase) return <CaseNotFound />;
  return <Inquiry kase={kase} attempt={attempt} review />;
}

function Inquiry({ kase, attempt, review = false }: { kase: Case; attempt: Attempt; review?: boolean }) {
  const updateStore = useAttempts((s) => s.update);
  const startNew = useAttempts((s) => s.startNew);
  const navigate = useNavigate();
  const [auditClaim, setAuditClaim] = useState<string | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const stepper = useRef<HTMLOListElement>(null);
  const moved = useRef(false);
  // A review that is not yet in the store (the demo attempt on first visit) keeps its step locally.
  const [localStep, setLocalStep] = useState(0);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [attempt.step, localStep]);

  const update: StepProps['update'] = (fn) => {
    updateStore(attempt.id, fn);
    if (review) {
      const draft = structuredClone(attempt);
      fn(draft);
      setLocalStep(draft.step);
    }
  };
  const readOnly = review || !!attempt.submittedAt;
  const reachable = (i: number) => STEPS.slice(0, i).every((_, j) => canAdvance(j, kase, attempt));
  const goTo = (i: number) => {
    if (i < 0 || i >= STEPS.length || !reachable(i)) return;
    moved.current = true;
    update((a) => {
      a.step = i;
      if (i >= 5 && !a.pushbackItems) {
        const labels = Object.fromEntries(
          kase.claims.map((c) => {
            const w = a.claims[c.id];
            return [
              c.id,
              w?.category !== undefined && w.confidence !== undefined
                ? { category: w.category, confidence: w.confidence }
                : undefined,
            ];
          }),
        );
        a.pushbackItems = selectPushback(kase, labels);
      }
    });
  };
  const step = review ? localStep : attempt.step;

  // On a phone the stepper scrolls sideways: keep the current step in view (horizontally only, never the page).
  useEffect(() => {
    const list = stepper.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!list || !current) return;
    list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
  }, [step]);
  const Step = STEP_COMPONENTS[step]!;
  const props: StepProps = { kase, attempt, update, readOnly, goTo, auditClaim, setAuditClaim };
  const blocked = !canAdvance(step, kase, attempt);

  return (
    <div className="container-content py-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-muted">
            Inquiry Loop{review ? ` · read-only review of ${attempt.alias}` : ''}
          </p>
          <h1 className="text-xl md:text-2xl">{kase.title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {kase.status === 'draft' && <Badge tone="amber">Draft case, not for use with students</Badge>}
            {attempt.synthetic && (
              <Badge tone="amber">Demo attempt: synthetic student, not a real student</Badge>
            )}
            {kase.illustrative && <Badge>Fictional, illustrative case</Badge>}
            {!kase.verified && <Badge tone="amber">Illustrative case — pending faculty verification</Badge>}
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          {!review && <span>Saved in this browser {new Date(attempt.updatedAt).toLocaleTimeString()}</span>}
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={attempt.showTimer}
              onChange={(e) =>
                update((a) => {
                  a.showTimer = e.target.checked;
                })
              }
              className="size-4 accent-[#1b1f3b]"
            />
            Show timer
          </label>
          {attempt.showTimer && (
            <span className="flex items-center gap-1 text-ink">
              <Clock aria-hidden="true" className="size-4" />
              <Elapsed since={attempt.createdAt} />
            </span>
          )}
        </div>
      </header>

      <nav aria-label="Inquiry steps" className="mt-6">
        <div
          role="progressbar"
          aria-label="Progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          aria-valuetext={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}
          className="h-1.5 overflow-hidden rounded-full bg-rule"
        >
          <div
            className="h-full rounded-full bg-gold transition-[width]"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <ol ref={stepper} className="relative mt-3 flex gap-1 overflow-x-auto pb-1">
          {STEPS.map((label, i) => {
            const isCurrent = i === step;
            const ok = reachable(i);
            return (
              <li key={label} className="shrink-0">
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  disabled={!ok}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex min-h-11 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium ${
                    isCurrent ? 'bg-ink text-parchment' : ok ? 'text-ink hover:bg-rule/60' : 'text-muted'
                  }`}
                >
                  <span aria-hidden="true" className="tabular-nums">
                    {i < step ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  {label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {attempt.submittedAt && (
        <div role="status" className="mt-6 rounded-xl border border-verified/40 bg-verified/10 p-4 text-sm">
          <p className="font-semibold">
            {review ? 'Read-only: this attempt was submitted' : 'Attempt submitted'}{' '}
            {new Date(attempt.submittedAt).toLocaleString()}.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link
              to={`/report/${attempt.id}`}
              className="inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-parchment no-underline"
            >
              Open the Kasauti Score report
            </Link>
            {review ? (
              <Link
                to={`/play/${kase.id}`}
                className="inline-flex min-h-11 items-center rounded-lg border border-ink/30 bg-paper px-4 text-sm font-medium no-underline"
              >
                Try it yourself
              </Link>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  moved.current = true;
                  setAuditClaim(undefined);
                  startNew(kase.id);
                }}
              >
                Start a new attempt
              </Button>
            )}
          </div>
        </div>
      )}

      <section aria-labelledby="step-heading" className="mt-6">
        <p className="text-xs font-semibold text-muted">
          Step {step + 1} of {STEPS.length}
        </p>
        <h2 id="step-heading" ref={heading} tabIndex={-1} className="mb-4 text-xl focus:outline-none">
          {STEPS[step]}
        </h2>
        <Step {...props} />
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-6">
        <Button variant="secondary" onClick={() => goTo(step - 1)} disabled={step === 0}>
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <div className="flex items-center gap-3">
            {blocked && (
              <p className="text-xs text-ink-soft" id="next-help">
                {step === 1 && 'Lock your initial decision to continue.'}
                {step === 3 && 'Judge every claim (a category and a confidence) to continue.'}
                {step === 5 && 'Hold or revise each pushback, with a reason, to continue.'}
              </p>
            )}
            <Button
              onClick={() => goTo(step + 1)}
              disabled={blocked}
              aria-describedby={blocked ? 'next-help' : undefined}
            >
              {step === 0 ? 'Start' : 'Next'}
            </Button>
          </div>
        ) : (
          !readOnly && (
            <Button
              disabled={!canSubmit(attempt)}
              onClick={() => {
                // The engine scores the final labels on the report page (scoreAttempt, brief §7.2).
                update((a) => {
                  a.submittedAt = new Date().toISOString();
                });
                navigate(`/report/${attempt.id}`);
              }}
            >
              <Send aria-hidden="true" className="size-4" /> Submit
            </Button>
          )
        )}
      </div>
    </div>
  );
}
