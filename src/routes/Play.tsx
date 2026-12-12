import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Check, Clock, Send } from 'lucide-react';
import { getBundledCase } from '../content/cases';
import { useAttempts } from '../state/attempts';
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

export default function Play() {
  const { caseId } = useParams();
  const kase = getBundledCase(caseId);
  const start = useAttempts((s) => s.start);
  const updateStore = useAttempts((s) => s.update);
  const startNew = useAttempts((s) => s.startNew);
  const attemptId = useAttempts((s) => (caseId ? s.current[caseId] : undefined));
  const attempt = useAttempts((s) => (attemptId ? s.attempts[attemptId] : undefined));
  const [auditClaim, setAuditClaim] = useState<string | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const banner = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (kase) start(kase.id);
  }, [kase, start]);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [attempt?.step]);

  if (!kase) {
    return (
      <section className="container-content py-24">
        <h1 className="text-2xl">Case not found</h1>
        <p className="mt-6">
          <Link to="/" className="underline">
            Return to the home page
          </Link>
        </p>
      </section>
    );
  }
  if (!attempt) return null;

  const update: StepProps['update'] = (fn) => updateStore(attempt.id, fn);
  const readOnly = !!attempt.submittedAt;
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
  const step = attempt.step;
  const Step = STEP_COMPONENTS[step]!;
  const props: StepProps = { kase, attempt, update, readOnly, goTo, auditClaim, setAuditClaim };
  const blocked = !canAdvance(step, kase, attempt);

  return (
    <div className="container-content py-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-muted">Inquiry Loop</p>
          <h1 className="text-xl md:text-2xl">{kase.title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {kase.status === 'draft' && <Badge tone="amber">Draft case, not for use with students</Badge>}
            {kase.illustrative && <Badge>Fictional, illustrative case</Badge>}
            {!kase.verified && <Badge tone="amber">Illustrative case — pending faculty verification</Badge>}
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span>Saved in this browser {new Date(attempt.updatedAt).toLocaleTimeString()}</span>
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
        <ol className="mt-3 flex gap-1 overflow-x-auto pb-1">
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
        <div
          ref={banner}
          tabIndex={-1}
          role="status"
          className="mt-6 rounded-xl border border-verified/40 bg-verified/10 p-4 text-sm focus:outline-none"
        >
          <p className="font-semibold">
            Attempt submitted {new Date(attempt.submittedAt).toLocaleString()} and saved in this browser.
          </p>
          <p className="mt-1">
            The Kasauti scoring engine is not installed in this build yet, so no score is shown. Nothing here
            is scored by any other method.
          </p>
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => {
              moved.current = true;
              setAuditClaim(undefined);
              startNew(kase.id);
            }}
          >
            Start a new attempt
          </Button>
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
                update((a) => {
                  a.submittedAt = new Date().toISOString();
                });
                window.requestAnimationFrame(() => {
                  banner.current?.scrollIntoView({ block: 'center' });
                  banner.current?.focus();
                });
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
