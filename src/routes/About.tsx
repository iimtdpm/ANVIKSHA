import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Page, Section, Sub, DataTable } from '../components/layout/Page';
import { SourceRef } from '../components/labels/SourceRef';
import { Sourced } from '../components/labels/Sourced';
import { NAME_SOURCES, SOURCES, allVerified, type SourceId } from '../content/sources';
import { CATEGORIES, DECISION_RULE } from '../domain/categories';
import { LEVELS, RELIANCE_THRESHOLD } from '../engine/kasauti-scoring';
import { CONFIG } from '../lib/config';
import { usePageTitle } from '../lib/usePageTitle';

// Content adapted from the dossier (§2–§4, §7, §14, §15, §17, §19, §22), keeping its caveats (brief §10.5).
// A row that cites a source is listed only once that source has been checked against its content.

type Finding = { ids: SourceId[]; finding: ReactNode; source: string; meaning: ReactNode };

const GLOBAL: Finding[] = [
  {
    ids: ['S1'],
    finding:
      'Higher confidence in GenAI is associated with less critical thinking; higher self-confidence with more. GenAI shifts critical thinking toward verifying information and integrating responses.',
    source: 'Lee et al., CHI 2025; survey of 319 knowledge workers, 936 work examples',
    meaning: (
      <>
        The managerial skill is moving from <em>producing</em> analysis to <em>verifying and integrating</em>{' '}
        it. A self-reported survey: an association, not a cause.
      </>
    ),
  },
  {
    ids: ['S2'],
    finding:
      'Students using an unrestricted GPT-4 tutor scored 48% higher in practice but 17% lower than the control group once AI was removed. A tutor with learning safeguards largely prevented the loss.',
    source: 'Bastani et al., PNAS 2025; field experiment with nearly 1,000 high-school students in Turkey',
    meaning:
      'Unstructured AI use can hollow out skill. Design choices decide whether AI helps or harms learning.',
  },
  {
    ids: ['S3'],
    finding:
      'Higher AI-usage frequency was significantly correlated with lower detection of hallucinated solutions. Awareness of hallucinations did not translate into systematic detection.',
    source: 'Deutsch & Oca, ASEE 2026; engineering students judging GPT-5.1 solutions',
    meaning: 'Frequent users, which means most of today’s students, are not automatically better judges.',
  },
  {
    ids: ['S4'],
    finding:
      'Students accepted incorrect ChatGPT suggestions in 52.1% of trials. A short AI-literacy text did not significantly reduce this; students who read it rejected correct suggestions in 36.8% of trials, against 19.1% in the control group.',
    source: 'Puppart & Aru, 2025 preprint; 36 high-school students in Estonia, eight maths puzzles each',
    meaning: (
      <>
        <strong>Warnings can backfire into blanket distrust.</strong> Training must score both errors. A small
        sample in a setting far from management education: a signal, not proof.
      </>
    ),
  },
  {
    ids: ['S6'],
    finding:
      'Over-reliance is the most frequent error in human–AI decision studies, and adding explanations has repeatedly failed to reduce it.',
    source: 'Vasconcelos et al., 2023, summarising earlier studies',
    meaning: 'Showing students the AI’s reasoning is not enough. Their own reasoning has to be forced.',
  },
  {
    ids: ['S5'],
    finding:
      '“Cognitive forcing” (for example, deciding before seeing the AI’s answer) significantly reduced over-reliance, but participants liked those designs least.',
    source: 'Buçinca, Malaya & Gajos, CSCW 2021; n = 199',
    meaning: 'A design lever exists. The engagement cost has to be managed.',
  },
];

const INDIA: Finding[] = [
  {
    ids: ['S7'],
    finding:
      '“The greatest risk is not plagiarism alone, but a shift from ‘thinking first’ to ‘AI first’, making judgement, verification, and intellectual ownership increasingly important”',
    source: 'EY India, Building AI readiness in Indian higher education',
    meaning: 'Industry analysis, not peer-reviewed.',
  },
  {
    ids: ['S8'],
    finding:
      'MBA employability fell to 72.76% in 2026 from 78% in 2025, “indicating an industry shift towards applied, cross domain managerial expertise”.',
    source: 'India Skills Report 2026 (Wheebox), as reported by Careers360',
    meaning:
      'A test-based employability measure with a proprietary method. The causal reason given is the report’s own interpretation.',
  },
  {
    ids: ['S15'],
    finding:
      'Employers increasingly expect MBA hires to know how to validate AI output and where human judgement remains essential.',
    source: 'Business Today, November 2026 (opinion)',
    meaning: 'Opinion; directional only.',
  },
  {
    ids: ['S9'],
    finding:
      'Management enrolment was 3,19,317 against an approved intake of 4,90,049 in 2025–26 (34.8% of seats vacant).',
    source: 'AICTE data reported by Careers360',
    meaning: 'A long tail of institutions with limited resources for premium simulations or licensed cases.',
  },
  {
    ids: ['S10'],
    finding: '56.18% of professor posts vacant across premier central institutions, including IIMs.',
    source: 'Parliamentary Standing Committee report 2025, via ThePrint',
    meaning: 'Covers central institutions only. No equivalent figure for private business schools was found.',
  },
];

function FindingsTable({ caption, rows }: { caption: string; rows: Finding[] }) {
  const shown = rows.filter((r) => allVerified(r.ids));
  if (!shown.length) return null;
  return (
    <DataTable
      caption={caption}
      head={['Finding', 'Source', 'What it means for management education']}
      rows={shown.map((r) => [
        r.finding,
        <span key="s" className="text-xs">
          {r.source}{' '}
          {r.ids.map((id) => (
            <SourceRef key={id} id={id} />
          ))}
        </span>,
        <span key="m" className="text-xs">
          {r.meaning}
        </span>,
      ])}
    />
  );
}

const pending = (rows: Finding[]) => rows.filter((r) => !allVerified(r.ids)).length;

const TOC = [
  { id: 'problem', label: 'The problem' },
  { id: 'insight', label: 'Core insight' },
  ...(allVerified(NAME_SOURCES) ? [{ id: 'foundations', label: 'Intellectual foundations' }] : []),
  { id: 'kasauti-score', label: 'The Kasauti Score' },
  { id: 'differentiation', label: 'What is new' },
  { id: 'evaluation', label: 'Evaluation plan' },
  { id: 'ethics', label: 'Responsible AI and ethics' },
  { id: 'limitations', label: 'Risks and limitations' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'sources', label: 'Sources' },
  { id: 'credits', label: 'Credits' },
];

export default function About() {
  usePageTitle('About');
  const held = pending(GLOBAL) + pending(INDIA);
  return (
    <Page
      eyebrow="About"
      title="Concept and research"
      intro={
        <p>
          Why ANVIKSHA exists, the ideas it rests on, how the Kasauti Score works, and what it does not yet
          claim. Adapted from the ANVIKSHA concept dossier. The sample case is fictional and every score shown
          in this app is synthetic or simulated.
        </p>
      }
      toc={TOC}
    >
      <Section id="problem" title="The problem, with evidence">
        <Sub title="What the research shows">
          <FindingsTable caption="Research findings" rows={GLOBAL} />
        </Sub>
        <Sub title="Indian context">
          <FindingsTable caption="Indian context" rows={INDIA} />
          <p>
            <strong>Evidence gap:</strong> we found no published study that measures GenAI over-reliance among
            Indian management students specifically. That is a reason to build the measurement in, not to
            overclaim.
          </p>
        </Sub>
        {held > 0 && (
          <p className="rounded-lg border border-rule bg-paper p-3 text-xs text-ink-soft">
            {held} further {held === 1 ? 'finding is' : 'findings are'} held back until checked against{' '}
            {held === 1 ? 'its' : 'their'} source; see <a href="#sources">Sources</a>.
          </p>
        )}
        <Sub title="Problem statement">
          <blockquote className="border-l-4 border-gold pl-4">
            Indian business schools are rapidly permitting GenAI, but they lack a practical, reusable,
            measurable way to train and assess the judgement GenAI now demands of managers. Future managers
            need to know when to accept AI analysis, when to reject it, and when the evidence cannot settle
            the question. The available responses (bans, warnings, ad-hoc critique assignments and
            hallucination spotting) either train no judgement, cannot be scaled, or reward blanket distrust.
          </blockquote>
          <p className="text-xs text-ink-soft">Our analysis, not a finding from a source.</p>
        </Sub>
      </Section>

      <Section id="insight" title="Core insight and design principle">
        <p>
          Judgement has two failure modes. <strong>Over-trust</strong> accepts a flawed claim;{' '}
          <strong>under-trust</strong> rejects or doubts a sound one. ANVIKSHA measures both, with
          denominators, so a student who rejects everything catches every error and still fails. See the{' '}
          <Link to="/#failure-modes">interactive table on the home page</Link>.
        </p>
        <Sub title="Plausible is not the same as defensible">
          <p>
            GenAI makes <em>plausible</em> analysis free. <strong>Plausible</strong> sounds right.{' '}
            <strong>Defensible</strong> survives evidence, arithmetic, alternative explanations and context. A{' '}
            <em>Misleading</em> claim uses true facts to reach an unjustified conclusion; a <em>Contested</em>{' '}
            claim is one on which the evidence genuinely points both ways.
          </p>
        </Sub>
        <blockquote className="font-display border-l-4 border-gold pl-4 text-lg">
          A student should not receive a high score simply for catching hallucinations. They should receive a
          high score for demonstrating sound, evidence-based managerial judgement.
        </blockquote>
        <Sub title="Design commitments">
          <ol className="list-decimal space-y-2 pl-6">
            <li>
              <strong>Faculty own the truth.</strong> Every answer key is approved claim by claim by a faculty
              member. GenAI drafts; it never decides correctness.
            </li>
            <li>
              <strong>Score both errors.</strong> Over-trust and under-trust are measured separately, with
              denominators shown.
            </li>
            <li>
              <strong>Commit before the AI speaks.</strong> Students record their own initial decision and
              confidence first.
            </li>
            <li>
              <strong>Evidence over opinion.</strong> Points come from citing the decisive evidence and
              reading it correctly, not from the act of disagreeing.
            </li>
            <li>
              <strong>Judge the decision process, not conformity.</strong> A student may reach a different
              decision from the instructor and still score highly if the reasoning is defensible.
            </li>
            <li>
              <strong>Keep three things separate:</strong> performance (the Kasauti Score), diagnosis (the
              trust and evidence analytics) and improvement (the learning-transfer design).
            </li>
            <li>
              <strong>Be honest about limits.</strong> No learning-gain claims until they are measured;
              illustrative data is always labelled.
            </li>
          </ol>
        </Sub>
      </Section>

      <Sourced ids={NAME_SOURCES}>
        <Section id="foundations" title="Intellectual foundations">
          <p>
            Kautilya&apos;s <em>Arthashastra</em> (Book 1, Chapter 2) names four sciences: ānvīkṣikī
            (inquiry), trayī (the Vedas), vārtā (agriculture, cattle-breeding and trade) and daṇḍanīti (the
            science of government). <SourceRef id="S20" /> In paraphrase, he describes ānvīkṣikī as a lamp for
            all branches of knowledge, a means in all activities and a support of all duties.{' '}
            <SourceRef id="S21" />
          </p>
          <p>
            In the Nyāya school, verbal testimony (śabda) is one of four valid means of knowledge (pramāṇa),
            alongside perception, inference and comparison. <SourceRef id="S22" /> <em>Nyāya Sūtra</em> 1.1.7
            defines it as <em lang="sa-Latn">āptopadeśaḥ śabdaḥ</em>: testimony is the instruction of a
            reliable person (āpta). Commenting on that sūtra, Vātsyāyana requires a reliable speaker to have
            first-hand knowledge of the matter, to intend to communicate it correctly and to be able to
            communicate it adequately. <SourceRef id="S23" />
          </p>
          <p>
            <strong>Our interpretation, not a claim the tradition makes about machines.</strong> An LLM&apos;s
            memo is testimony. It is fluent and able to communicate, but it fails the first condition
            structurally: it has no first-hand knowledge of the firm, the books or the field. Its reliability
            has to be established claim by claim, against evidence and inference. That is what ANVIKSHA
            trains.
          </p>
          <DataTable
            caption="The Nyāya method mapped onto ANVIKSHA"
            head={['Nyāya concept', 'Meaning', 'In ANVIKSHA']}
            rows={[
              [
                'Pramāṇa',
                'Valid means of knowledge',
                'The Evidence Room: only valid sources earn evidence points',
              ],
              [
                'Śabda / āpta',
                'Testimony / reliable speaker',
                'The AI memo, treated as testimony whose reliability must be established',
              ],
              [
                'Saṃśaya',
                'Doubt',
                'The Unsupported and Contested categories: legitimate doubt is a correct answer',
              ],
              [
                'Hetvābhāsa',
                'A fallacious reason that looks like a reason',
                'The Misleading category: true facts, unjustified conclusion',
              ],
              [
                'Tarka',
                'Hypothetical (counterfactual) reasoning',
                'The pushback round and the counterarguments on focus claims',
              ],
              ['Nirṇaya', 'Ascertainment after weighing both sides', 'The final managerial decision'],
            ]}
          />
        </Section>
      </Sourced>

      <Section id="kasauti-score" title="The Kasauti Score">
        <p>
          The Kasauti Score defines what good judgement means operationally. Every screen in the student loop
          exists to produce evidence for one of its five dimensions.
        </p>
        <Sub title="Claim categories and the decision rule">
          <DataTable
            caption="Claim categories"
            head={['Category', 'Rule', 'Trust direction']}
            rows={CATEGORIES.map((c) => [
              <strong key="c">{c.label}</strong>,
              c.rule,
              c.trust ? 'Trust' : 'Do not trust',
            ])}
          />
          <ol className="list-decimal space-y-1 pl-6">
            {DECISION_RULE.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>
        </Sub>
        <Sub title="The scorecard">
          <DataTable
            caption="The scorecard"
            head={['Dimension', 'Points', 'How it is scored', 'Scored by']}
            rows={[
              [
                '1. Claim judgement',
                25,
                'Exact category = full; near miss in the same trust direction = half; trust-direction error = 0',
                'Code against the faculty key',
              ],
              [
                '2a. Decisive evidence',
                10,
                'Full credit if the decisive exhibit is cited and read in the right direction; half if cited but misread',
                'Code',
              ],
              [
                '2b. Source credibility',
                5,
                'Fails if the student relied on a weak source without strong decisive evidence, or cited nothing',
                'Code',
              ],
              ['2c. Evidence interpretation', 10, 'Rubric', 'Faculty (AI-assisted only in Live Mode)'],
              ['3a. Omissions', 8, 'Share of the key’s omissions the student identified', 'Faculty'],
              [
                '3b. Focus reasoning',
                12,
                'Assumption, argument, counterargument, limitation: 1 point each on three focus claims',
                'Faculty',
              ],
              ['4a. Calibration', 10, '10 × (1 − min(1, |mean confidence − accuracy| ÷ 0.5))', 'Code'],
              [
                '4b. Discrimination',
                5,
                '5 × clamp((confidence when right − confidence when wrong) ÷ 0.3, 0, 1)',
                'Code',
              ],
              [
                '5. Decision quality',
                15,
                'Evidence 5, risks and trade-offs 4, feasibility 3, uncertainties and next steps 3. Process, not conformity',
                'Faculty',
              ],
              [
                <strong key="t">Total</strong>,
                <strong key="p">100</strong>,
                '55 automatic · 45 assisted',
                '',
              ],
            ]}
          />
          <p className="text-sm">
            The Brier score is reported as a diagnostic only. Calibration is not scored as 15 × (1 − Brier)
            because a student who answers 50% on every claim would then earn 11.25 of 15 whatever their
            accuracy. The confidence scale starts at 20% because a pure guess among five categories is right
            20% of the time.
          </p>
        </Sub>
        <Sub title="Levels and reliance profile">
          <DataTable
            caption="Performance levels"
            head={['Score', 'Level']}
            rows={LEVELS.map((l, i) => [
              i === LEVELS.length - 1
                ? `Below ${LEVELS[i - 1]!.min}`
                : `${l.min}–${i === 0 ? 100 : LEVELS[i - 1]!.min - 1}`,
              `Level ${l.level}, ${l.name}`,
            ])}
          />
          <p>
            Levels are task-level and instructional, not validated. The reliance profile is reported
            separately: Calibrated when over-trust and under-trust are both at or below{' '}
            {RELIANCE_THRESHOLD * 100}%; Over-trusting or Over-rejecting when one is above it; Inconsistent
            when both are. The threshold is an instructional choice. Labels describe performance on this task,
            never the student as a person.
          </p>
        </Sub>
        <Sub title="Why the score resists gaming">
          <DataTable
            caption="Gaming strategies"
            head={['Strategy', 'What happens', 'Engine test total (synthetic)']}
            rows={[
              [
                'Accept every claim',
                'Half the claims are sound, so claim judgement gives 12.5 of 25; over-trust is 5 of 5 and calibration collapses',
                '42.5',
              ],
              [
                'Reject every claim',
                'Near-miss credit on flawed claims but zero on sound ones; under-trust is 5 of 5',
                '49.0',
              ],
              [
                'Answer 50% everywhere and guess',
                'Calibration falls to 4 of 15; citing nothing fails the weak-source check',
                '37.0',
              ],
              [
                'Cite every exhibit',
                'Decisive-source credit, but the weak-source check fails wherever weak sources are cited without strong ones',
                '—',
              ],
              ['Learn the category mix', 'The mix varies by case and is never disclosed', '—'],
            ]}
          />
          <p className="text-xs text-ink-soft">
            Totals come from the engine run on the sample case with illustrative assisted points; they are
            recomputed by the test suite on every build.
          </p>
        </Sub>
        <Sub title="Answer-key rules, enforced in code before a case can publish">
          <ul className="list-disc space-y-1 pl-6">
            <li>
              10–12 claims, of which 4–6 are Verified, so under-trust is measurable; at least 3 other
              categories.
            </li>
            <li>
              Every claim except Unsupported cites at least one decisive exhibit; every exhibit is tagged
              strong or weak.
            </li>
            <li>At least 2 weak-source traps, exactly 3 focus claims and at least 1 listed omission.</li>
            <li>
              Every claim carries a faculty explanation and a named approver. Placeholder approvals are
              rejected.
            </li>
          </ul>
        </Sub>
        <Sub title="Three outputs, never conflated">
          <DataTable
            caption="Three outputs"
            head={['Output', 'Question it answers', 'Content']}
            rows={[
              [
                'Kasauti Score',
                'How well did the student judge on this case?',
                '100 points, five dimensions, level',
              ],
              [
                'Trust and evidence diagnostics',
                'What pattern explains the score?',
                'Over- and under-trust with denominators, calibration gap, discrimination, Brier score, accuracy by confidence band, weak-source use, claim-by-claim outcomes',
              ],
              [
                'Learning-transfer design',
                'Does judgement improve on new, AI-free problems?',
                'AI-free pre-test, ANVIKSHA, parallel AI-free post-test, with case order counterbalanced. Raw change only; not causal without a comparison group',
              ],
            ]}
          />
        </Sub>
      </Section>

      <Section id="differentiation" title="What is new, and what is not">
        <p>
          <strong>New is the combination:</strong> five-category, two-sided claim judgement against a
          faculty-verified key; calibration and discrimination scoring; commit-before-AI plus persuasive
          pushback; an evidence room graded by credibility, with weak-source traps; omission-spotting; faculty
          authoring in which GenAI drafts and humans verify behind a publish gate; and a framing of AI output
          as testimony.
        </p>
        <p>
          <strong>Not new, and we say so:</strong> asking students to critique AI; the cognitive-forcing idea;
          proper scoring rules; AI-assisted grading. We found no tool that combines these into a reusable,
          measurable teaching artefact for management education, but that does not prove none exists.
        </p>
      </Section>

      <Section id="evaluation" title="Evaluation and validation plan">
        <p>
          <strong>What we claim today:</strong> the problem is evidenced and the mechanism is grounded in
          published research. We make no claim that ANVIKSHA improves learning until it has been measured.
        </p>
        <DataTable
          caption="Research questions"
          head={['#', 'Question', 'Expected direction']}
          rows={[
            ['RQ1', 'Does a round of ANVIKSHA raise appropriate reliance on a new, parallel case?', 'Up'],
            [
              'RQ2',
              'Does it reduce over-trust without raising under-trust?',
              'Over-trust down; under-trust not up',
            ],
            [
              'RQ3',
              'Does calibration improve (smaller confidence–accuracy gap, higher discrimination)?',
              'Improves',
            ],
            ['RQ4', 'Does judgement transfer to an AI-free decision task?', 'Possibly; uncertain'],
            [
              'RQ5',
              'Are the assisted scores reliable (AI vs faculty, faculty vs faculty)?',
              'To be established',
            ],
          ]}
        />
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Phase 0, usability check:</strong> 5–10 peers complete one round and answer clarity and
            time questions. Reported only as a usability check. Not yet run.
          </li>
          <li>
            <strong>Phase 1, within-class pre/post:</strong> parallel cases A and B with the same claim mix,
            order counterbalanced, debrief between rounds. Raw change with confidence intervals. Not causal.
          </li>
          <li>
            <strong>Phase 2, comparison study:</strong> sections randomised to ANVIKSHA or an active control
            (a written &ldquo;critique the AI&rdquo; assignment on the same case), then an AI-free transfer
            case.
          </li>
          <li>
            <strong>Phase 3, validity work:</strong> faculty review of claims, keys and rubrics; inter-rater
            agreement for the assisted dimensions; case equating; pre-registration and ethics approval before
            collecting data.
          </li>
        </ul>
      </Section>

      <Section id="ethics" title="Responsible AI and ethics">
        <DataTable
          caption="Responsible AI and ethics"
          head={['Issue', 'Our position']}
          rows={[
            [
              'Deliberately flawed AI content',
              'Students are told at the start that the memo mixes sound and flawed claims. Every flaw is revealed and explained in the report and the debrief. The purpose is training, not deception.',
            ],
            [
              'Real organisations',
              'Fictional organisations and platforms only, to avoid defamation and to stop students checking “facts” about real firms that a model may have hallucinated.',
            ],
            [
              'Fairness of scoring',
              '55 points are deterministic and reproducible. Assisted points stay provisional until faculty confirm them.',
            ],
            [
              'Labels',
              'Levels and reliance profiles describe performance on one task, never the student as a person.',
            ],
            [
              'Privacy',
              'No personal data needed: attempts are stored in the browser under a pseudonymous class code. The Decision Lab sends stage metadata and shares selected responses when you request help. Consent is required for any research use.',
            ],
            [
              'Transparency about our own AI use',
              <Link key="t" to="/ai-transparency">
                See AI transparency.
              </Link>,
            ],
            [
              'Over-claiming',
              'Effectiveness is unmeasured until the evaluation plan is carried out, and we say so.',
            ],
          ]}
        />
      </Section>

      <Section id="limitations" title="Risks and honest limitations">
        <DataTable
          caption="Risks"
          head={['Risk', 'Mitigation']}
          rows={[
            [
              'An error in the answer key (a “Verified” claim is debatable, or a planted flaw is defensible)',
              'An exhibit line for every claim; numbers recomputed in code; an independent human review of the key. The sample key is pending faculty verification.',
            ],
            [
              'Read as “another spot-the-hallucination quiz”',
              'Lead with two-sided scoring, under-trust and faculty authoring.',
            ],
            [
              'Flaws too easy or too obscure',
              'Mix difficulty; calibrate with a few peers before classroom use.',
            ],
            ['Gaming the score', 'Two-sided scoring, calibration, an undisclosed category mix.'],
            ['No evidence of learning gains yet', 'Present the evaluation design; claim nothing more.'],
            [
              'Students find forcing designs effortful',
              'Short rounds and visible stakes; track satisfaction.',
            ],
            [
              'The assisted (rubric) scores are unreliable',
              'Provisional status, faculty confirmation, a reliability study.',
            ],
          ]}
        />
        <Sub title="Limitations of this build">
          <ul className="list-disc space-y-1 pl-6">
            <li>The sample case is fictional and its answer key awaits faculty verification.</li>
            <li>Every score shown is synthetic (engine tests) or simulated (the dashboard demo class).</li>
            <li>India-specific evidence on GenAI over-reliance among management students was not found.</li>
            <li>No official judging rubric for the competition was available.</li>
            <li>
              The original classroom case runs locally. Decision Lab assistance is optional. The assisted 45
              points are marked by faculty in the dashboard.
            </li>
          </ul>
        </Sub>
      </Section>

      <Section id="glossary" title="Glossary">
        <DataTable
          caption="Glossary"
          head={['Term', 'Meaning in ANVIKSHA']}
          rows={[
            ...(allVerified(NAME_SOURCES)
              ? [
                  ['Anvīkṣā', 'The act of inquiry: looking again before accepting. The product name'],
                  ['Ānvīkṣikī', 'The discipline of critical inquiry; one of Kautilya’s four sciences'],
                  ['Pramāṇa', 'A valid means of knowledge (perception, inference, comparison, testimony)'],
                  [
                    'Śabda / āpta',
                    'Testimony / a reliable speaker. AI advice is treated as testimony whose reliability must be established',
                  ],
                ]
              : []),
            ['Kasauṭī', 'Touchstone. The name of the 100-point score'],
            ['Over-trust / under-trust', 'Accepting a flawed claim / rejecting a sound one'],
            ['Appropriate reliance', 'Trusting AI exactly as far as the evidence warrants'],
            ['Calibration (gap)', 'The difference between average confidence and accuracy'],
            ['Discrimination', 'How much more confident a student is when right than when wrong'],
            ['Brier score', 'Mean squared error of confidence against correctness; diagnostic only'],
            ['Cognitive forcing', 'A design that makes people reason before seeing AI output'],
            ['Decisive evidence', 'The exhibit that settles a claim'],
            ['Weak-source trap', 'A low-credibility exhibit placed beside a claim to test source judgement'],
            ['Focus claim', 'One of three claims requiring written reasoning'],
            ['Omission', 'An important issue the AI memo never mentions'],
            ['FPO', 'Farmer-producer organisation'],
            ['APMC mandi', 'A regulated agricultural wholesale market in India'],
          ]}
        />
      </Section>

      <Section id="sources" title="Sources">
        <p className="text-sm">
          The Source Register: the only sources this app cites. Each opens in a new tab. A claim is shown only
          once the source it cites has been checked against the claim; the rest are listed here but not cited.
        </p>
        <ol className="space-y-3 text-sm">
          {SOURCES.map((s) => (
            <li key={s.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-xs font-semibold">{s.id}</span>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                {s.citation}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <span className={`text-xs ${s.contentVerified ? 'text-verified-ink' : 'text-ink-soft'}`}>
                {s.contentVerified
                  ? `Checked against the source on ${s.contentVerified}`
                  : 'Not yet checked against the source; not cited in the app'}
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="credits" title="Credits">
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
          <dt className="font-semibold">Team</dt>
          <dd>{CONFIG.teamNames.join(', ')}</dd>
          <dt className="font-semibold">Institution</dt>
          <dd>{CONFIG.institution}</dd>
          <dt className="font-semibold">Track and competition</dt>
          <dd>
            {CONFIG.track} track, {CONFIG.competition}
          </dd>
          <dt className="font-semibold">Typefaces</dt>
          <dd>
            Fraunces, Inter and Noto Serif Devanagari, under the SIL Open Font License 1.1, served from this
            site.
          </dd>
          <dt className="font-semibold">Icons</dt>
          <dd>Lucide, under the ISC licence.</dd>
          <dt className="font-semibold">Illustrations</dt>
          <dd>Original SVG drawings made for ANVIKSHA. No photographs are used.</dd>
          <dt className="font-semibold">Built with</dt>
          <dd>
            GenAI assistance, recorded on the <Link to="/ai-transparency">AI transparency</Link> page.
          </dd>
        </dl>
      </Section>
    </Page>
  );
}
