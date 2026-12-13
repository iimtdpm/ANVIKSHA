import { Link } from 'react-router';
import { Printer } from 'lucide-react';
import { Page, Section, Sub, DataTable } from '../components/layout/Page';
import { Button } from '../components/ui/Button';
import { SAMPLE_CASE } from '../content/cases';
import { SAMPLE_CASE_ID } from '../content/cases/ids';
import { usePageTitle } from '../lib/usePageTitle';

// Dossier §10 and §7.4 (brief §6). The answer key is not reproduced here: it lives in the Case Studio, behind the
// faculty passcode, so this page can be shared without giving students the answers.
export default function TeachingNote() {
  usePageTitle('Teaching note');
  return (
    <Page
      eyebrow="For faculty · printable"
      title="Teaching note: judging an AI consultant's memo"
      intro={
        <p>
          Sample case: <em>{SAMPLE_CASE.title}</em> (fictional, illustrative; its key awaits faculty
          verification). The answer key and the faculty explanations are in the{' '}
          <Link to="/studio">Case Studio</Link>.
        </p>
      }
      actions={
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer aria-hidden="true" className="size-4" /> Print the teaching note
        </Button>
      }
    >
      <Section id="objectives" title="Learning objectives">
        <p>By the end of a session, students can:</p>
        <ol className="list-none space-y-2">
          {[
            'distinguish plausible from evidence-backed claims in AI-generated managerial analysis;',
            'classify claims as Verified, Contradicted, Unsupported, Misleading or Contested, and justify each;',
            'locate the decisive evidence for a claim and judge the credibility of its source;',
            'calibrate their confidence, avoiding both over-trust and under-trust;',
            'identify what an AI analysis leaves out, including context that does not fit Indian conditions;',
            'turn the audit into a defensible recommendation that states risks and next steps.',
          ].map((t, i) => (
            <li key={t}>
              <strong>LO{i + 1}</strong> {t}
            </li>
          ))}
        </ol>
      </Section>

      <Section id="fit" title="Where it fits">
        <DataTable
          caption="Courses and example case focus"
          head={['Course', 'Example case focus']}
          rows={[
            ['Strategy', 'Market entry, exclusivity, partnerships'],
            ['Marketing', 'Pricing claims, channel choice, demand forecasts'],
            ['Corporate finance and accounting', 'Working capital, margins, credit decisions'],
            ['Operations and supply chain', 'Supplier contracts, capacity, quality clauses'],
            ['Information systems / AI for managers', 'Using and governing AI in decisions'],
            ['Business ethics and governance', 'Stakeholder claims, member governance'],
            ['Rural, cooperative and public management', 'FPOs, SHGs, public programmes'],
            ['Executive education', 'Board-style review of AI-drafted proposals'],
          ]}
        />
        <p>
          <strong>Learners:</strong> BBA/BMS, MBA/PGDM and executive programmes. Prerequisites: basic
          financial statements and one framework from the host course.
        </p>
      </Section>

      <Section id="plan" title="A 75-minute session plan">
        <DataTable
          caption="Session plan"
          head={['Minutes', 'Activity', 'Faculty role']}
          rows={[
            [
              '0–5',
              'Frame the problem: “AI will write your first draft at work. Who checks it?”',
              'Set the stakes; no lecture on AI risks (warnings alone can backfire)',
            ],
            [
              '5–45',
              'Round 1 in ANVIKSHA: brief, commit, audit, pushback, omissions, decision',
              'Circulate; do not hint',
            ],
            [
              '45–65',
              'Dashboard-led debrief on the three claims that fooled most students',
              'Cold-call by reliance profile, not by name; draw out the cues students missed',
            ],
            [
              '65–72',
              'Frame the lesson: the five categories, plausible vs defensible, testimony and the reliable-speaker test',
              'Connect to the course framework',
            ],
            [
              '72–75',
              'Assign round 2 (parallel case) as homework',
              'Compare both rounds and discuss differences in case difficulty',
            ],
          ]}
        />
        <p>
          <strong>Preparation:</strong> about 30 minutes to review and approve a ready-made case, or 60–90
          minutes to author and verify a new one in the Case Studio. Students open the case at{' '}
          <Link to={`/play/${SAMPLE_CASE_ID}`}>/play/{SAMPLE_CASE_ID}</Link>.
        </p>
      </Section>

      <Section id="debrief" title="Debrief questions">
        <ol className="list-decimal space-y-2 pl-6">
          <li>Which claim fooled most of us, and what made it persuasive?</li>
          <li>Where did we reject sound analysis, and why did it feel wrong?</li>
          <li>Claim C4 used a true fact. At what step did the conclusion stop following?</li>
          <li>What single piece of evidence would have settled the Contested claim?</li>
          <li>Which parts of the AI&apos;s advice assumed conditions that do not hold for this FPO?</li>
          <li>What did the AI never mention, and why might a model miss it?</li>
          <li>When the AI pushed back, did you change your mind for a good reason or a confident tone?</li>
          <li>What is your personal rule for when to verify AI output at work?</li>
        </ol>
      </Section>

      <Section id="rubrics" title="Rubrics for the assisted 45 points">
        <Sub title="Evidence interpretation (10)">
          <DataTable
            caption="Evidence interpretation rubric"
            head={['Level', 'Points', 'Descriptor']}
            rows={[
              [
                'Excellent',
                '9–10',
                'Uses the decisive figures correctly, notes their limits, and links each to the claim',
              ],
              [
                'Good',
                '6–8',
                'Uses relevant evidence but overlooks sampling or payment assumptions',
              ],
              ['Developing', '3–5', 'Names sources but misreads or does not connect them'],
              ['Weak', '0–2', 'Asserts without evidence, or relies on weak sources'],
            ]}
          />
        </Sub>
        <Sub title="Omissions (8)">
          <p>The share of the key&apos;s omissions the student identified: 8 × matched ÷ listed.</p>
        </Sub>
        <Sub title="Focus reasoning (12)">
          <p>
            For each of the three focus claims, 1 point each for naming the hidden assumption, a logical
            argument, a counterargument, and a limitation or alternative reading.
          </p>
        </Sub>
        <Sub title="Decision quality (15)">
          <DataTable
            caption="Decision quality rubric"
            head={['Criterion', 'Points', 'Full marks look like']}
            rows={[
              ['Supported by evidence', '5', 'Every key reason traces to an exhibit or a recomputed figure'],
              [
                'Risks and trade-offs',
                '4',
                'Names the main downside of the chosen option and what is given up',
              ],
              [
                'Practical feasibility',
                '3',
                'The recommendation can actually be executed by this organisation',
              ],
              [
                'Uncertainties and next steps',
                '3',
                'States what is still unknown and how to resolve it before committing',
              ],
            ]}
          />
          <p>
            Grade the process, not conformity: a different final decision can still earn full marks if it is
            defensible.
          </p>
        </Sub>
      </Section>

      <Section id="assessment" title="Assessment uses">
        <DataTable
          caption="Assessment uses"
          head={['Use', 'How']}
          rows={[
            ['Formative (recommended default)', 'Round 1 ungraded, round 2 graded or reflective'],
            ['Graded component', 'Kasauti Score from round 2, with faculty confirming the assisted points'],
            [
              'Assurance of learning',
              'Aggregate dimension scores across sections; track over-trust rates by programme',
            ],
            [
              'Assessment redesign',
              'An “AI-permitted” assessment: the task is to judge AI, and the audit trail shows the process',
            ],
          ]}
        />
      </Section>
      <Section id="implementation" title="Running a class across devices">
        <p>
          Use Sahyadri for formative practice. Open the judge tour to inspect a simulated report and
          dashboard. Before grading, independently check the eight exhibits, every claim and pushback, and
          each calculation. In Studio record named approval for a reviewed case. Use the same case version on
          all devices.
        </p>
        <p>
          Assign a pseudonymous class code on Home. After submission choose “Export for faculty” under Review
          and next round. Send that JSON through a private course channel. Faculty open the matching
          dashboard, close the simulated debrief, select This class, expand Class files and use “Import
          student exports for this case”. Check counts against attendance and review skipped files. The code
          alone does not sync devices. The public demo gate offers no security. Use a private browser profile
          and delete files according to institutional policy.
        </p>
        <p>
          Students may flag a claim before exporting. Review the exhibit and document any change before
          confirming marks. Compare two independent raters on a sample. Discuss any scoring disagreement
          before graded use.
        </p>
      </Section>
      <Section id="evidence-rules" title="How to mark citations">
        <p>
          For claims with decisive sources, coverage equals matches divided by required sources. Precision
          equals matches divided by selected sources, or zero if empty. Each contributes five points across
          the case. Halve both for a claim judged in the wrong trust direction. A credibility check requires
          all and only the strong decisive sources. Discuss rejected evidence in a note. Review disputes
          before assigning grades.
        </p>
        <p>
          Sahyadri revision 2 asks about exclusivity directly. Distinguish voluntary survey responses from
          grower interviews. For the cash test draw day 0, day 7 and day 45 on the board. Keep future receipts
          separate from the cash needed to reach settlement.
        </p>
      </Section>
      <Section id="limits" title="Limits and contingencies">
        <p>
          The sample key awaits faculty review. Ten claims give noisy confidence estimates. The weights and
          case equivalence need validation. Synthetic results establish no learning gain. Practice is
          ungraded. The finance extension uses different scoring.
        </p>
        <p>
          With the case open, skip optional AI if the service fails and use the printed case questions or
          local prompts. Ask what evidence would reverse the recommendation. Keep personal details out of
          answers and obtain separate consent before research use.
        </p>
      </Section>
    </Page>
  );
}
