import { Printer } from 'lucide-react';
import { Page, Section } from '../components/layout/Page';
import { Button } from '../components/ui/Button';
import { SourceRef } from '../components/labels/SourceRef';
import { Sourced } from '../components/labels/Sourced';
import { CONFIG } from '../lib/config';
import { usePageTitle } from '../lib/usePageTitle';

// Dossier §21.1, with the bracketed placeholders filled from CONFIG. A statistic appears only once its source has
// been checked (brief §4); the engine-test totals come from this project's own tests.
export default function ConceptNote() {
  usePageTitle('Concept note');
  return (
    <Page
      eyebrow="Concept note"
      title="ANVIKSHA — The Managerial Judgement Lab for the AI Age"
      intro={
        <>
          <p className="font-display italic">Investigate before you believe — or dismiss.</p>
          <p className="mt-2 text-sm">
            {CONFIG.teamNames.join(', ')} · {CONFIG.institution} · {CONFIG.track} track · {CONFIG.competition}
          </p>
        </>
      }
      actions={
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer aria-hidden="true" className="size-4" /> Print the concept note
        </Button>
      }
    >
      <Section id="problem" title="The problem">
        <p>
          Management graduates will increasingly receive analysis that GenAI has drafted first. The new
          managerial skill is judging that analysis: accepting what the evidence supports, rejecting what it
          contradicts, and recognising when neither the AI nor the evidence settles the question. Business
          schools are permitting GenAI quickly, but they lack a practical, reusable and measurable way to
          train and assess this judgement. Bans train no judgement. Warnings can backfire. &ldquo;Critique the
          AI&rdquo; assignments are valuable but manual and unscored.
        </p>
      </Section>

      <Section id="evidence" title="Evidence and rationale">
        <ul className="list-disc space-y-2 pl-6">
          <Sourced ids={['S1']}>
            <li>
              In a survey of 319 knowledge workers, higher confidence in GenAI was associated with less
              critical thinking (Lee et al., CHI 2025). <SourceRef id="S1" />
            </li>
          </Sourced>
          <Sourced ids={['S2']}>
            <li>
              In a field experiment with nearly 1,000 students, unrestricted AI use raised practice scores by
              48% but lowered unaided exam performance by 17%; a tutor with safeguards largely prevented the
              loss (Bastani et al., <em>PNAS</em> 2025). <SourceRef id="S2" />
            </li>
          </Sourced>
          <Sourced ids={['S3']}>
            <li>
              More frequent AI use correlated with worse detection of AI errors (Deutsch &amp; Oca, ASEE
              2026). <SourceRef id="S3" />
            </li>
          </Sourced>
          <Sourced ids={['S4']}>
            <li>
              In a small randomised study, a short AI-literacy text did not significantly reduce acceptance of
              incorrect ChatGPT suggestions, but students who read it rejected correct ones more often than
              the control group (Puppart &amp; Aru, 2025). <SourceRef id="S4" />
            </li>
          </Sourced>
        </ul>
        <p>
          Judgement therefore has two failure modes, over-trust and under-trust, and training must address
          both.
          <Sourced ids={['S8']}>
            {' '}
            In India, MBA employability fell to 72.76% in 2026 (India Skills Report), with employers seeking
            applied managerial expertise. <SourceRef id="S8" />
          </Sourced>
        </p>
      </Section>

      <Section id="learners" title="Target learners">
        <p>
          BBA/BMS, MBA/PGDM and executive learners in any functional course, together with the faculty who
          teach them.
        </p>
      </Section>

      <Section id="innovation" title="The innovation">
        <p>
          ANVIKSHA is a web-based judgement lab. Students play an analyst auditing an AI consultant&apos;s
          memo on a realistic Indian business decision; the sample case asks whether a farmer-producer
          organisation should sign an exclusive contract with a quick-commerce platform. They:
        </p>
        <ol className="list-decimal space-y-1 pl-6">
          <li>commit to their own view before seeing the AI&apos;s;</li>
          <li>classify every claim as Verified, Contradicted, Unsupported, Misleading or Contested;</li>
          <li>
            cite evidence from an evidence room that mixes audited accounts with WhatsApp forwards and press
            releases;
          </li>
          <li>state their confidence;</li>
          <li>defend their judgements against the AI&apos;s pushback;</li>
          <li>name what the AI left out;</li>
          <li>make a defensible managerial decision.</li>
        </ol>
      </Section>

      <Section id="genai" title="Role of GenAI">
        <p>
          In Sahyadri Valley, 1,150 growers face an offer of ₹2 more per kilogram. Learners must test whether
          a higher invoice leaves growers better off after commission, delivery and packing. The case memo
          stays fixed. Students can ask a live model to choose a challenge linked to an exhibit and a sentence
          they wrote during pushback or reflection. The model cannot award marks. If unavailable, a labelled
          local prompt keeps the exercise moving.
        </p>
        <p className="text-sm text-ink-soft">
          The Evidence Room quotes case documents through local search. Faculty can edit a sample in Studio.
          Live drafting and rubric suggestions require separate configuration. The fictional sample key awaits
          independent review.
        </p>
      </Section>

      <Section id="mechanism" title="Pedagogical mechanism">
        <p>
          The design combines evidence-based management, appropriate reliance on automation, cognitive
          forcing, calibration and deliberate practice.
          <Sourced ids={['S22', 'S23']}>
            {' '}
            It is framed by the Nyāya theory of testimony: AI advice is <em>śabda</em>, and testimony must be
            tested against evidence and inference. <SourceRef id="S22" /> <SourceRef id="S23" />
          </Sourced>
        </p>
      </Section>

      <Section id="score" title="The Kasauti Score">
        <p>
          The full case gives 25 points each to judgement and evidence, 20 to reasoning and 15 each to
          calibration and decision quality. Half the weight goes to testing individual claims because managers
          need to justify what they accept as well as what they reject. Code scores 55 points. Faculty assess
          45 by rubric. In synthetic tests with 28 illustrative rubric points, accepting everything scored
          42.5 and rejecting everything scored 49. These are engineering checks.
        </p>
      </Section>

      <Section id="outcomes" title="Expected outcomes and evaluation">
        <p>
          We expect higher appropriate reliance and better calibration from round 1 to a parallel round 2,
          without a rise in under-trust. ANVIKSHA has a built-in instrument: parallel cases, counterbalanced
          order and an AI-free transfer task. We make no effectiveness claim before this is tested.
        </p>
      </Section>

      <Section id="differentiation" title="Differentiation">
        <p>
          Students practise both accepting sound advice and rejecting flawed advice. A board can reach a
          different decision and still earn full decision marks by defending it with evidence, trade-offs and
          feasible next steps.
        </p>
      </Section>

      <Section id="scalability" title="Scalability">
        <p>
          Sahyadri is the flagship. Tiruppur offers a second full exercise. Quick-Commerce uses a separate
          finance score. The three-claim preview is ungraded. Class codes group local attempts. Cross-device
          review uses private file exchange.
        </p>
      </Section>
    </Page>
  );
}
