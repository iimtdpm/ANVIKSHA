import type { SourceId } from './sources';

// Landing-page evidence cards (brief §7.1). Each figure was checked against its source on 2026-12-12;
// see qa/source-verification.md. A card with verified: false is never rendered.
export type EvidenceCard = {
  sourceId: SourceId;
  figure: string;
  figureLabel: string;
  finding: string;
  study: string;
  caveat: string;
  verified: boolean;
};

export const EVIDENCE_CARDS: EvidenceCard[] = [
  {
    sourceId: 'S1',
    figure: '319',
    figureLabel: 'knowledge workers surveyed',
    finding: 'Higher confidence in GenAI was associated with less critical thinking.',
    study: 'Lee et al., CHI 2025',
    caveat: 'Self-reported survey. An association, not proof of cause.',
    verified: true,
  },
  {
    sourceId: 'S2',
    figure: '−17%',
    figureLabel: 'on the unaided exam',
    finding:
      'Unrestricted GPT use gave +48% in practice and −17% on the unaided exam; a tutor with safeguards largely prevented the loss.',
    study: 'Bastani et al., PNAS 2025',
    caveat: 'Field experiment with nearly 1,000 students.',
    // Not yet checked against the paper: SSRN blocks automated reading (QUESTIONS.md B6).
    verified: false,
  },
  {
    sourceId: 'S4',
    figure: '52.1%',
    figureLabel: 'of incorrect AI suggestions were accepted',
    finding:
      'A short AI-literacy text did not reduce this. Students who read it rejected correct suggestions more often: in 36.8% of trials, against 19.1% in the control group.',
    study: 'Puppart & Aru, 2025 preprint',
    caveat: 'Preprint. 36 high-school students in Estonia, eight maths puzzles each.',
    verified: true,
  },
];

export const shownEvidence = () => EVIDENCE_CARDS.filter((c) => c.verified);
