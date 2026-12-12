import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { RotateCcw } from 'lucide-react';
import { Page, Section } from '../components/layout/Page';
import { Button } from '../components/ui/Button';
import { CONFIG } from '../lib/config';
import { SAMPLE_CASE_ID } from '../content/cases/ids';
import { DEMO_ATTEMPT_ID, buildDemoAttempt } from '../content/demo-attempt';
import { useAttempts } from '../state/attempts';
import { useStudio } from '../state/studio';
import { usePageTitle } from '../lib/usePageTitle';

type Step = {
  n: number;
  title: string;
  text: string;
  to: string;
  cta: string;
  facultyOnly?: boolean;
  extra?: { to: string; label: string };
};

const STEPS: Step[] = [
  {
    n: 1,
    title: 'The problem',
    text: 'Two verified findings on relying on AI, and why training must score both over-trust and under-trust.',
    to: '/#evidence',
    cta: 'Show me the evidence',
  },
  {
    n: 2,
    title: 'A student round',
    text: 'Step through a pre-filled attempt by the "realistic" synthetic student: commit first, audit ten claims, face pushback, decide. Read-only.',
    to: `/review/${DEMO_ATTEMPT_ID}`,
    cta: 'Show me the round',
    extra: { to: `/play/${SAMPLE_CASE_ID}`, label: 'Or try it yourself' },
  },
  {
    n: 3,
    title: 'The Kasauti Score report',
    text: 'The report for that attempt: 55 automatic points from the engine, 45 assisted points marked "illustrative", the reliance profile and the claim-by-claim key.',
    to: `/report/${DEMO_ATTEMPT_ID}`,
    cta: 'Show me the report',
  },
  {
    n: 4,
    title: 'The faculty side',
    text: 'The Case Studio with the sample case open at the approval gate: publishing stays locked until every claim is approved by a named faculty member.',
    to: `/studio/${SAMPLE_CASE_ID}?tab=review`,
    cta: 'Show me the Studio',
    facultyOnly: true,
  },
  {
    n: 5,
    title: 'The debrief dashboard',
    text: 'A SIMULATED class of 40 in Debrief mode on claim C4, the claim the simulated class got right least often.',
    to: `/dashboard/${SAMPLE_CASE_ID}?data=simulated&debrief=C4`,
    cta: 'Show me the dashboard',
    facultyOnly: true,
  },
];

export default function Judges() {
  usePageTitle("Judge's tour");
  const navigate = useNavigate();
  const unlock = useStudio((s) => s.unlock);
  const resetAttempts = useAttempts((s) => s.reset);
  const resetStudio = useStudio((s) => s.reset);
  const [done, setDone] = useState(false);

  return (
    <Page
      eyebrow="For judges"
      title="How to evaluate ANVIKSHA in 5 minutes"
      intro={
        <p>
          Five steps, about a minute each. Everything runs in your browser in Demo Mode: no account, no API
          key, no data leaves the page. The sample case is fictional; the student attempt is synthetic and the
          class is simulated, and each is labelled so where it appears.
        </p>
      }
    >
      <Section id="tour" title="The tour">
        <ol className="space-y-4">
          {STEPS.map((s) => (
            <li key={s.n} className="card grid gap-4 p-5 sm:grid-cols-[3rem_1fr_auto] sm:items-center">
              <span className="font-display text-3xl font-semibold text-gold-deep">{s.n}</span>
              <div>
                <h3 className="text-lg">{s.title}</h3>
                <p className="mt-1 text-sm text-ink-soft">{s.text}</p>
                {s.extra && (
                  <Link to={s.extra.to} className="mt-2 inline-flex min-h-11 items-center text-sm underline">
                    {s.extra.label}
                  </Link>
                )}
              </div>
              <Button
                onClick={() => {
                  // The faculty passcode gate is a demo convenience, not security; the tour opens it for judges.
                  if (s.facultyOnly) unlock();
                  navigate(s.to);
                }}
              >
                {s.cta}
              </Button>
            </li>
          ))}
        </ol>
        <p className="text-sm text-ink-soft">
          Faculty pages normally ask for a passcode. The tour opens them for you; to enter it by hand, use{' '}
          <code className="rounded bg-paper px-1.5 py-0.5">{CONFIG.facultyPasscode}</code>. It is a demo gate
          kept in the browser, not a security control.
        </p>
      </Section>

      <Section id="evaluate" title="What to look for">
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Two-sided scoring.</strong> Accepting every claim scores 42.5 and rejecting every claim
            49.0 in the engine tests; the realistic student reaches 72.7.
          </li>
          <li>
            <strong>Truth from faculty only.</strong> The 55 automatic points come from a deterministic engine
            scored against a faculty key; no model decides what is correct.
          </li>
          <li>
            <strong>Honest labels.</strong> Illustrative case, synthetic attempt, simulated class, provisional
            assisted points: each is marked where it appears.
          </li>
          <li>
            <strong>Reusable.</strong> The Case Studio turns any case with exhibits into a new judgement lab,
            behind a publish gate.
          </li>
        </ul>
      </Section>

      <Section id="documents" title="Documents">
        <ul className="grid gap-2 sm:grid-cols-2">
          {[
            ['/concept-note', 'Concept note'],
            ['/teaching-note', 'Teaching note'],
            ['/ai-transparency', 'AI transparency'],
            ['/about#sources', 'Sources'],
          ].map(([to, label]) => (
            <li key={to}>
              <Link
                to={to!}
                className="card flex min-h-11 items-center px-4 py-3 text-sm font-medium no-underline hover:border-ink/40"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="reset" title="Reset the demo">
        <p className="text-sm">
          Clears every attempt, Studio case and faculty marking stored in this browser, then restores the demo
          attempt.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              resetAttempts([buildDemoAttempt()]);
              resetStudio();
              setDone(true);
            }}
          >
            <RotateCcw aria-hidden="true" className="size-4" /> Reset all demo data
          </Button>
          <p role="status" className="text-sm">
            {done ? 'Demo data reset. The demo attempt has been restored.' : ''}
          </p>
        </div>
      </Section>

      <Section id="credits" title="Credits">
        <p className="text-sm">
          {CONFIG.teamNames.join(', ')} · {CONFIG.institution} · {CONFIG.track} track · {CONFIG.competition}.
          See also <Link to="/about#credits">full credits</Link>.
        </p>
      </Section>
    </Page>
  );
}
