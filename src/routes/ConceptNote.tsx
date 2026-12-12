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
          GenAI acts as a teaching assistant on both sides of the classroom. For faculty, it drafts the memo,
          the claims, a draft answer key, weak-source traps and pushback lines from any case. For students, it
          answers questions only from the exhibits and argues back persuasively. It never decides correctness.
          Faculty approve every claim, code checks every number, and the student-facing memo is frozen after
          approval.
        </p>
        <p className="text-sm text-ink-soft">
          The original case runs in Demo Mode: it calls no model, uses deterministic retrieval and case-file
          pushback lines, and shows the authoring step as a pre-generated example.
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
          A 100-point scorecard: claim judgement 25; evidence intelligence 25; critical reasoning 20;
          confidence calibration 15; decision quality 15. Fifty-five points are scored deterministically
          against the faculty key. Forty-five are rubric-based and confirmed by faculty. The score penalises
          both over-trust and under-trust: in our engine tests, accepting every claim scores 42.5 and
          rejecting every claim scores 49. Students score highly for sound, evidence-based managerial
          judgement, not for catching hallucinations.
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
          AI tutors make AI a better teacher; ANVIKSHA makes students better judges of AI. It turns the
          &ldquo;critique the AI&rdquo; practice into a reusable, scored, calibrated and faculty-authored
          artefact.
        </p>
      </Section>

      <Section id="scalability" title="Scalability">
        <p>
          ANVIKSHA works on any topic, in any browser, with no case licences. Each case is a ready teaching
          module: case, evidence, verified key, teaching note and dashboard.
        </p>
      </Section>
    </Page>
  );
}
