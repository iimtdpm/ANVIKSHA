// Dossier §6: the twelve-step workflow in three lanes, built in HTML (not an image) so it reflows to a phone.
type Step = { n: number; title: string; text: string; demo?: string };
type Lane = { id: string; title: string; steps: Step[] };

const LANES: Lane[] = [
  {
    id: 'faculty',
    title: 'Faculty: GenAI as teaching assistant',
    steps: [
      { n: 1, title: 'Faculty sets up', text: 'case brief, evidence library, objectives' },
      {
        n: 2,
        title: 'GenAI drafts',
        text: 'the AI memo claims and a draft key',
        demo: 'In this Demo Mode build: a pre-generated draft, labelled as such.',
      },
      {
        n: 3,
        title: 'Automatic checks',
        text: 'second-model check, numbers recomputed',
        demo: 'In this build: key rules and a figure check run in code; no second model.',
      },
      { n: 4, title: 'Faculty approves', text: 'each claim, or the case cannot publish' },
    ],
  },
  {
    id: 'student',
    title: 'Student: investigate before you believe, or dismiss',
    steps: [
      { n: 5, title: 'Commit first', text: 'decide before seeing any AI output' },
      { n: 6, title: 'Audit the memo', text: 'category, confidence, evidence per claim' },
      { n: 7, title: 'Face pushback', text: 'AI defends claims; hold or revise' },
      { n: 8, title: 'Decide', text: 'omissions, reasoning, final recommendation' },
    ],
  },
  {
    id: 'scoring',
    title: 'Scoring and feedback',
    steps: [
      { n: 9, title: 'Code scores 55', text: 'claims, evidence, calibration vs key' },
      {
        n: 10,
        title: 'Rubric: 45 pts',
        text: 'AI-assisted; faculty confirms or overrides',
        demo: 'In this build: faculty mark the rubric; no AI pre-fill.',
      },
      { n: 11, title: 'Student report', text: 'Kasauti Score, trust profile, feedback' },
      { n: 12, title: 'Class dashboard', text: 'claims that fooled the class; debrief' },
    ],
  },
];

export function Workflow() {
  return (
    <section aria-labelledby="workflow-heading" id="how-it-works" className="border-t border-rule bg-paper">
      <div className="container-content py-16">
        <h2 id="workflow-heading" className="text-xl md:text-2xl">
          How it works: GenAI drafts, faculty own the truth, students judge, code scores
        </h2>
        <p className="mt-3 max-w-prose text-ink-soft">
          Truth enters at one point only: faculty approval of the answer key (step 4). Everything the code
          scores in step 9 is measured against that key. After the debrief, round 2 runs on a parallel case.
        </p>
        <div className="mt-8 space-y-5">
          {LANES.map((lane) => (
            <div key={lane.id} className="rounded-2xl bg-parchment p-4 md:p-5">
              <h3 className="font-sans text-sm font-semibold">{lane.title}</h3>
              <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {lane.steps.map((s) => (
                  <li
                    key={s.n}
                    className={`rounded-xl border bg-paper p-4 ${s.n === 6 ? 'border-2 border-gold-deep' : 'border-rule'}`}
                  >
                    <p className="font-semibold">
                      <span className="tabular-nums text-gold-deep">{s.n}</span> {s.title}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">{s.text}</p>
                    {s.demo && <p className="mt-2 border-t border-rule pt-2 text-xs text-muted">{s.demo}</p>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
