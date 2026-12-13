import { Link } from 'react-router';
import { Page, Section, DataTable } from '../components/layout/Page';
import { CONFIG } from '../lib/config';
import { ENGINE_VERSION } from '../engine/kasauti-scoring';
import { usePageTitle } from '../lib/usePageTitle';

// Dossier §9 (brief §6: where GenAI is used, and is not, plus the model and version in use).
export default function AiTransparency() {
  usePageTitle('AI transparency');
  const live = CONFIG.llmProvider !== 'none';
  return (
    <Page
      eyebrow="AI transparency"
      title="Where GenAI is used in ANVIKSHA, and where it is not"
      intro={
        <p>
          GenAI is used where it does something a static case cannot. It is never used to decide what is true:
          code uses a fixed key. The sample awaits independent faculty review.
        </p>
      }
    >
      <Section id="decision-lab" title="Decision Lab">
        <p>
          Optional Gemini or Groq assistance selects an exhibit, a sentence from your reasoning and a teaching
          prompt. The application supplies the exact evidence and calculates scores locally and on the server.
          Live responses show the model and prompt version. Offline prompts are scripted. Commitment and
          transfer have no model access. Stage changes send session metadata only.
        </p>
      </Section>
      <Section id="in-use" title="Original classroom case">
        <p>
          Sahyadri uses fixed pushback lines. In practice, pushback and reflection, optional AI selects a
          follow-up and combines a hypothetical change with a second question. The model selects from fixed
          choices linked to exhibits and highlights a sentence. Hypotheticals are separate from case facts.
          The provider receives the claim ID, phase and up to 800 characters of reasoning. A local question
          replaces failed calls. Students need no personal API key.
        </p>
        <div className="card p-5">
          <p className="font-semibold">
            {live ? `Provider: ${CONFIG.llmProvider}` : 'Core assessment runs locally.'}
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-6 text-sm">
            <li>
              The Evidence Room answers by deterministic keyword retrieval over the exhibits, quoting them
              word for word.
            </li>
            <li>
              Pushback lines are written into the case file in advance. In the sample case, eight of them are
              drafts awaiting faculty review, and the Pushback step labels them as drafts.
            </li>
            <li>Feedback on the report is written by fixed rules from the answer key and the diagnostics.</li>
            <li>
              Faculty mark the 45 assisted points. Optional AI suggestions require separate setup and review.
            </li>
            <li>
              &ldquo;Draft with AI&rdquo; in the Case Studio loads a pre-generated example, labelled
              &ldquo;AI-drafted example (pre-generated)&rdquo;.
            </li>
            <li>
              The 55 automatic points come from kasauti-scoring.js (version {ENGINE_VERSION}), which uses no
              AI.
            </li>
          </ul>
        </div>
      </Section>

      <Section id="roles" title="The six AI roles in the design">
        <DataTable
          caption="Six AI roles"
          head={['Role', 'What the model does', 'What it never does', 'Control', 'In this build']}
          rows={[
            [
              'Authoring assistant (faculty)',
              'Drafts the memo, claims, draft key, decisive-evidence links, weak-source traps, omissions and pushback lines',
              'Publish anything unapproved',
              'Per-claim faculty approval; manual numerical review required',
              'Example or optional live draft with a faculty token',
            ],
            [
              'The AI consultant (student)',
              'Authors the persuasive memo the student audits, generated at authoring time and then frozen',
              'Change during the session',
              'Frozen after approval',
              'The memo is a fixed case file',
            ],
            [
              'Evidence Room assistant (student)',
              'Answers questions only from the exhibits, quoting the line it relies on',
              'Answer from outside the exhibits; it replies “Not in the evidence.” instead',
              'Restricted retrieval; quote required; 5-question cap',
              'Keyword retrieval, no model',
            ],
            [
              'Pushback persona (student)',
              'Argues against 2–3 of the student’s judgements',
              'Reveal the key or invent new facts',
              'Lines drawn from the approved key',
              'Prepared challenge plus an optional live follow-up',
            ],
            [
              'Rubric assistant',
              'Scores the assisted dimensions against fixed descriptors, quoting the student’s words',
              'Award a point without quoting the student',
              'Provisional until faculty confirm',
              'Optional suggestions for faculty review',
            ],
            [
              'Feedback explainer',
              'Turns the key and the student’s choices into a short debrief',
              'Add facts not in the key',
              'Generated only from approved key text',
              'Fixed rules, no model',
            ],
          ]}
        />
      </Section>

      <Section id="controls" title="How hallucinations are controlled">
        <ol className="list-decimal space-y-2 pl-6">
          <li>
            Ground truth comes from faculty, not from a model. New cases require approval claim by claim.
          </li>
          <li>
            Numeric checks assist review. Faculty must recompute derived figures and decide what the exhibits
            support.
          </li>
          <li>The memo is frozen after approval, so live questions cannot change the case or answer key.</li>
          <li>Evidence answers are restricted to the exhibits, with mandatory word-for-word quotes.</li>
          <li>Feedback is drawn only from the key.</li>
          <li>Faculty can request an independent check when a second model is configured.</li>
        </ol>
      </Section>

      <Section id="oversight" title="Human oversight, privacy and integrity">
        <ul className="list-disc space-y-2 pl-6">
          <li>Faculty review new cases before publication and can override every assisted score.</li>
          <li>
            Attempts are stored only in this browser under a pseudonymous class code. No personal data is
            needed, and optional Decision Lab assistance sends only the inputs listed beside each request.
          </li>
          <li>
            The task is to judge AI, so a student who pastes the memo into another chatbot still has to
            decide, with evidence, which answer to trust.
          </li>
        </ul>
      </Section>

      <Section id="building" title="How GenAI was used to build ANVIKSHA">
        <p>
          The concept dossier was researched and drafted with GenAI assistance. This application&apos;s code,
          its tests, and the adaptation of dossier text into pages were produced with an AI coding assistant
          (Claude by Anthropic and OpenAI Codex), directed and reviewed by the team. The scoring engine was
          reconstructed from the dossier&apos;s published formulas and checked against every number the
          dossier reports. Earlier development is documented in <code>AI_USAGE.md</code> in the project
          repository.
        </p>
        <p>
          See also the <Link to="/about#sources">Source Register</Link>: a claim is shown only once its source
          has been checked.
        </p>
      </Section>
    </Page>
  );
}
