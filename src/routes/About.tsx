import './about.css';
import LiveCoach from '../components/play/LiveCoach';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Page, Sub, DataTable } from '../components/layout/Page';
import { SourceRef } from '../components/labels/SourceRef';
import { Sourced } from '../components/labels/Sourced';
import { NAME_SOURCES, SOURCES, allVerified } from '../content/sources';
import { CATEGORIES, DECISION_RULE } from '../domain/categories';
import { LEVELS, RELIANCE_THRESHOLD } from '../engine/kasauti-scoring';
import { CONFIG } from '../lib/config';
import { usePageTitle } from '../lib/usePageTitle';

const studies = [
  {
    id: 'S1',
    number: '319',
    unit: 'knowledge workers',
    title: 'Confidence can change how we check',
    text: 'In a survey, higher confidence in generative AI was associated with less self-reported critical thinking. The study cannot establish cause and effect.',
    lesson: 'Record an independent decision before opening the memo.',
  },
  {
    id: 'S4',
    number: '52.1%',
    unit: 'of incorrect suggestions accepted',
    title: 'Warnings can cut both ways',
    text: 'In a preprint involving 36 secondary students, a short AI literacy text did not significantly reduce reliance on wrong advice. Students who read it rejected correct suggestions more often.',
    lesson: 'Score both misplaced trust and unjustified rejection.',
  },
  {
    id: 'S5',
    number: '199',
    unit: 'experiment participants',
    title: 'A pause can improve scrutiny',
    text: 'Participants who had to think through a decision relied less on incorrect AI advice than those shown simple AI explanations. The most effective designs received the lowest subjective ratings.',
    lesson: 'Keep the independent judgement step short and give it a clear purpose.',
  },
] as const;
export default function About() {
  usePageTitle('About');
  const { hash } = useLocation();
  useEffect(() => {
    const target = document.getElementById(hash.slice(1));
    if (target instanceof HTMLDetailsElement) {
      target.open = true;
      target.scrollIntoView();
    }
  }, [hash]);

  return (
    <div className="story">
      <Page
        eyebrow="About ANVIKSHA   /   PromptEd 2026"
        title="When should a manager trust AI?"
        intro={
          <>
            <p>Audit an AI memo. Weigh the evidence. Make the call.</p>
            <div className="storyLinks">
              <Link to="/play/sahyadri-valley-fpo">Try the case →</Link>
              <Link to="/about#sources">Read the research</Link>
            </div>
            <svg aria-hidden="true" viewBox="0 0 320 280">
              <circle cx="160" cy="140" r="125" fill="#262256" />
              {Array.from({ length: 48 }, (_, i) => (
                <path
                  key={i}
                  transform={`rotate(${i * 7.5} 160 140)`}
                  d={i % 4 ? 'M160 23v14' : 'M160 12v36'}
                  stroke="#8c93ff"
                  strokeWidth="2"
                />
              ))}
              <path d="M8 140Q158 -9 312 140Q158 289 8 140" fill="#8feeff" />
              <circle cx="160" cy="140" r="72" fill="#8064e9" />
              <circle cx="160" cy="140" r="55" fill="#172054" />
              <circle cx="160" cy="140" r="38" fill="#89adff" />
              <circle cx="160" cy="140" r="24" fill="#072623" />
              <circle cx="145" cy="121" r="10" fill="#fff9e6" />
            </svg>
          </>
        }
      >
        <div id="coach">
          <LiveCoach
            example
            claim="Sales rose after a price cut, so the cut caused the increase."
            reason="The sales report shows higher volume in the same month."
          />
        </div>

        <details id="problem">
          <summary>Research findings</summary>
          <div className="prose-reading">
            <div className="research">
              {studies
                .filter((x) => allVerified([x.id]))
                .map((x) => (
                  <article key={x.id}>
                    <div>
                      <strong>{x.number}</strong>
                      <small>{x.unit}</small>
                    </div>
                    <div>
                      <h3>{x.title}</h3>
                      <p>
                        {x.text} <SourceRef id={x.id} />
                      </p>
                      <p>
                        <b>In class</b> · {x.lesson}
                      </p>
                    </div>
                  </article>
                ))}
            </div>
          </div>
        </details>
        <details id="insight">
          <summary>How it works</summary>
          <div className="prose-reading">
            <p>
              Judgement has two failure modes. <strong>Over-trust</strong> accepts a flawed claim;{' '}
              <strong>under-trust</strong> rejects or doubts a sound one. ANVIKSHA measures both, with
              denominators, so a student who rejects everything catches every error and still fails. See the{' '}
              <Link to="/#failure-modes">interactive table on the home page</Link>.
            </p>
            <Sub title="Plausible is not the same as defensible">
              <p>
                GenAI makes <em>plausible</em> analysis free. <strong>Plausible</strong> sounds right.{' '}
                <strong>Defensible</strong> survives evidence, arithmetic, alternative explanations and
                context. A <em>Misleading</em> claim uses true facts to reach an unjustified conclusion; a{' '}
                <em>Contested</em> claim is one on which the evidence genuinely points both ways.
              </p>
            </Sub>
            <blockquote className="font-display border-l-4 border-gold pl-4 text-lg">
              A student should not receive a high score simply for catching hallucinations. They should
              receive a high score for demonstrating sound, evidence-based managerial judgement.
            </blockquote>
            <Sub title="Design commitments">
              <ol className="list-decimal space-y-2 pl-6">
                <li>
                  <strong>Faculty own the truth.</strong> Every answer key is approved claim by claim by a
                  faculty member. GenAI drafts; it never decides correctness.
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
          </div>
        </details>

        <Sourced ids={NAME_SOURCES}>
          <details id="foundations">
            <summary>Intellectual foundations</summary>
            <div className="prose-reading">
              <p>
                Kautilya&apos;s <em>Arthashastra</em> (Book 1, Chapter 2) names four sciences: ānvīkṣikī
                (inquiry), trayī (the Vedas), vārtā (agriculture, cattle-breeding and trade) and daṇḍanīti
                (the science of government). <SourceRef id="S20" /> In paraphrase, he describes ānvīkṣikī as a
                lamp for all branches of knowledge, a means in all activities and a support of all duties.{' '}
                <SourceRef id="S21" />
              </p>
              <p>
                In the Nyāya school, verbal testimony (śabda) is one of four valid means of knowledge
                (pramāṇa), alongside perception, inference and comparison. <SourceRef id="S22" />{' '}
                <em>Nyāya Sūtra</em> 1.1.7 defines it as <em lang="sa-Latn">āptopadeśaḥ śabdaḥ</em>: testimony
                is the instruction of a reliable person (āpta). Commenting on that sūtra, Vātsyāyana requires
                a reliable speaker to have first-hand knowledge of the matter, to intend to communicate it
                correctly and to be able to communicate it adequately. <SourceRef id="S23" />
              </p>
              <p>
                <strong>Our interpretation, not a claim the tradition makes about machines.</strong> An
                LLM&apos;s memo is testimony. It is fluent and able to communicate, but it fails the first
                condition structurally: it has no first-hand knowledge of the firm, the books or the field.
                Its reliability has to be established claim by claim, against evidence and inference. That is
                what ANVIKSHA trains.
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
            </div>
          </details>
        </Sourced>

        <details id="kasauti-score">
          <summary>The Kasauti Score</summary>
          <div className="prose-reading">
            <p>
              The Kasauti Score defines what good judgement means operationally. Every screen in the student
              loop exists to produce evidence for one of its five dimensions.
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
                The Brier score is reported as a diagnostic only. Calibration is not scored as 15 × (1 −
                Brier) because a student who answers 50% on every claim would then earn 11.25 of 15 whatever
                their accuracy. The confidence scale starts at 20% because a pure guess among five categories
                is right 20% of the time.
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
                {RELIANCE_THRESHOLD * 100}%; Over-trusting or Over-rejecting when one is above it;
                Inconsistent when both are. The threshold is an instructional choice. Labels describe
                performance on this task, never the student as a person.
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
          </div>
        </details>

        <details id="differentiation">
          <summary>Design choices</summary>
          <div className="prose-reading">
            <p>
              <strong>New is the combination:</strong> five-category, two-sided claim judgement against a
              faculty-verified key; calibration and discrimination scoring; commit-before-AI plus persuasive
              pushback; an evidence room graded by credibility, with weak-source traps; omission-spotting;
              faculty authoring in which GenAI drafts and humans verify behind a publish gate; and a framing
              of AI output as testimony.
            </p>
            <p>
              <strong>Not new, and we say so:</strong> asking students to critique AI; the cognitive-forcing
              idea; proper scoring rules; AI-assisted grading. We found no tool that combines these into a
              reusable, measurable teaching artefact for management education, but that does not prove none
              exists.
            </p>
          </div>
        </details>

        <details id="evaluation">
          <summary>Evaluation plan</summary>
          <div className="prose-reading">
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
                <strong>Phase 0, usability check:</strong> 5–10 peers complete one round and answer clarity
                and time questions. Reported only as a usability check. Not yet run.
              </li>
              <li>
                <strong>Phase 1, within-class pre/post:</strong> parallel cases A and B with the same claim
                mix, order counterbalanced, debrief between rounds. Raw change with confidence intervals. Not
                causal.
              </li>
              <li>
                <strong>Phase 2, comparison study:</strong> sections randomised to ANVIKSHA or an active
                control (a written &ldquo;critique the AI&rdquo; assignment on the same case), then an AI-free
                transfer case.
              </li>
              <li>
                <strong>Phase 3, validity work:</strong> faculty review of claims, keys and rubrics;
                inter-rater agreement for the assisted dimensions; case equating; pre-registration and ethics
                approval before collecting data.
              </li>
            </ul>
          </div>
        </details>

        <details id="ethics">
          <summary>Responsible AI and ethics</summary>
          <div className="prose-reading">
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
          </div>
        </details>

        <details id="limitations">
          <summary>Limitations</summary>
          <div className="prose-reading">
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
                <li>
                  The demonstration dashboard uses simulated data. Your report reflects your own responses.
                </li>

                <li>
                  The original classroom case runs locally. Decision Lab assistance is optional. The assisted
                  45 points are marked by faculty in the dashboard.
                </li>
              </ul>
            </Sub>
          </div>
        </details>

        <details id="glossary">
          <summary>Glossary</summary>
          <div className="prose-reading">
            <DataTable
              caption="Glossary"
              head={['Term', 'Meaning in ANVIKSHA']}
              rows={[
                ...(allVerified(NAME_SOURCES)
                  ? [
                      ['Anvīkṣā', 'The act of inquiry: looking again before accepting. The product name'],
                      ['Ānvīkṣikī', 'The discipline of critical inquiry; one of Kautilya’s four sciences'],
                      [
                        'Pramāṇa',
                        'A valid means of knowledge (perception, inference, comparison, testimony)',
                      ],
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
                [
                  'Weak-source trap',
                  'A low-credibility exhibit placed beside a claim to test source judgement',
                ],
                ['Focus claim', 'One of three claims requiring written reasoning'],
                ['Omission', 'An important issue the AI memo never mentions'],
                ['FPO', 'Farmer-producer organisation'],
                ['APMC mandi', 'A regulated agricultural wholesale market in India'],
              ]}
            />
          </div>
        </details>

        <details id="sources">
          <summary>Sources</summary>
          <div className="prose-reading">
            <ol className="reading">
              {SOURCES.filter((s) => s.contentVerified).map((s) => (
                <li key={s.id}>
                  <a href={s.url} rel="noopener noreferrer" target="_blank">
                    <strong>{s.id}</strong>
                    <span>{s.citation}</span>
                    <span aria-hidden="true">→</span>
                    <span className="sr-only">Opens in a new tab</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </details>

        <details id="credits">
          <summary>Credits</summary>
          <div className="prose-reading">
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">Created by</dt>
              <dd>{CONFIG.teamNames.join(', ')} · DPM, ISA</dd>
              <dt className="font-semibold">Institution</dt>
              <dd>Indian Institute of Management Tiruchirappalli</dd>
              <dt className="font-semibold">Track and competition</dt>
              <dd>
                {CONFIG.track} track, {CONFIG.competition}
              </dd>
              <dt className="font-semibold">Typefaces</dt>
              <dd>
                Fraunces, Inter and Noto Serif Devanagari, under the SIL Open Font License 1.1, served from
                this site.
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
          </div>
        </details>
      </Page>
    </div>
  );
}
