import Trial from './Trial';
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
    text: 'Why good advice gets dismissed.',
    to: '/about#problem',
    cta: 'Show me the evidence',
  },
  {
    n: 2,
    title: 'A student round',
    text: 'Audit ten claims as a simulated student.',
    to: `/review/${DEMO_ATTEMPT_ID}`,
    cta: 'Show me the round',
    extra: { to: `/play/${SAMPLE_CASE_ID}`, label: 'Or try it yourself' },
  },
  {
    n: 3,
    title: 'The Kasauti Score report',
    text: 'See how trust and confidence affect the score.',
    to: `/report/${DEMO_ATTEMPT_ID}`,
    cta: 'Show me the report',
  },
  {
    n: 4,
    title: 'The faculty side',
    text: 'Inspect the claim approval process.',
    to: `/studio/${SAMPLE_CASE_ID}?tab=review`,
    cta: 'Show me the Studio',
    facultyOnly: true,
  },
  {
    n: 5,
    title: 'The debrief dashboard',
    text: 'Discuss the hardest claim in a simulated class of 40.',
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
      title="The five-minute tour"
      intro={
        <p>
          Make a decision, test three claims and challenge the AI. Then explore a separate simulated report
          and class.
        </p>
      }
    >
      <Trial />
      {!__SINGLE_FILE__ && (
        <details className="card my-5 p-5">
          <summary className="cursor-pointer font-semibold">Watch the narrated demo · 2 min 29 sec</summary>
          <video
            controls
            playsInline
            preload="none"
            className="mt-4 w-full rounded-xl"
            aria-label="Sahyadri Valley case walkthrough"
            src="/assets/prompted/ANVIKSHA-Demo.mp4"
          >
            <track kind="captions" src="/assets/prompted/demo.vtt" srcLang="en" label="English" />
          </video>
          <a className="mt-3 inline-block underline" href="/assets/prompted/ANVIKSHA-Demo.mp4" download>
            Download video
          </a>
        </details>
      )}
      <Section id="tour" title="Explore the full case">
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
        <details>
          <summary>Faculty access</summary>
          <p className="text-sm text-ink-soft">
            Faculty pages normally ask for a passcode. The tour opens them for you; to enter it by hand, use{' '}
            <code className="rounded bg-paper px-1.5 py-0.5">{CONFIG.facultyPasscode}</code>. It is a demo
            gate kept in the browser, not a security control.
          </p>
        </details>
      </Section>

      <Section id="evaluate" title="What to look for">
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Two-sided scoring.</strong> Accepting every claim scores 42.5 and rejecting every claim
            49.0 in synthetic tests with 28 illustrative rubric points each. A mixed response reaches 72.7.
          </li>
          <li>
            <strong>Faculty review pending.</strong> The 55 automatic points come from a deterministic engine
            scored against a draft key; no model decides what is correct.
          </li>
          <li>
            <strong>Honest labels.</strong> Illustrative case, synthetic attempt, simulated class, provisional
            assisted points: each is marked where it appears.
          </li>
          <li>
            <strong>Reusable.</strong> Faculty can adapt cases with exhibits in Studio, behind a publish gate.
          </li>
        </ul>
      </Section>

      <Section id="documents" title="Documents">
        {!__SINGLE_FILE__ && (
          <a
            className="mb-4 inline-block rounded-xl bg-basalt px-5 py-3 font-semibold text-white"
            href="/assets/prompted/ANVIKSHA-PromptEd-2026.zip"
            download
          >
            Download all five submission items · ZIP
          </a>
        )}
        {!__SINGLE_FILE__ && (
          <div className="mb-4 flex flex-wrap gap-5">
            <a className="underline" href="/assets/prompted/ANVIKSHA-Concept.pdf">
              Concept note · PDF
            </a>
            <a className="underline" href="/assets/prompted/ANVIKSHA-Teaching.pdf">
              Teaching note · PDF
            </a>
            <a className="underline" href="/assets/prompted/ANVIKSHA-Prompt-Log.pdf">
              Prompt log · PDF
            </a>
          </div>
        )}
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
              if (
                !window.confirm(
                  'Erase all locally stored attempts, markings and Studio cases on this device?',
                )
              )
                return;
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
