import type { CategoryId, Claim } from './case';

/** A sound claim is one the key marks Verified; every other category is a flaw. */
export const isSound = (c: Pick<Claim, 'key'>) => c.key === 'Verified';

export type CategoryMeta = { id: CategoryId; label: string; rule: string; trust: boolean };

// Dossier §7.1, verbatim (brief §8: "Use the dossier's category rules verbatim").
export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'Verified',
    label: 'Verified',
    rule: 'A fact confirmed by the evidence, or an inference that validly follows from verified facts',
    trust: true,
  },
  { id: 'Contradicted', label: 'Contradicted', rule: 'The evidence disproves it', trust: false },
  {
    id: 'Unsupported',
    label: 'Unsupported',
    rule: 'Testable, but nothing in the evidence addresses it',
    trust: false,
  },
  {
    id: 'Misleading',
    label: 'Misleading',
    rule: 'True facts, unjustified conclusion (a hetvābhāsa: a reason that only looks like a reason)',
    trust: false,
  },
  {
    id: 'Contested',
    label: 'Contested',
    rule: 'Relevant evidence exists but points both ways',
    trust: false,
  },
];

// Dossier §7.1, the decision rule shown to students.
export const DECISION_RULE = [
  'Is the claim a fact or a conclusion?',
  'If it is a fact, does the evidence confirm it (Verified), disprove it (Contradicted) or say nothing about it (Unsupported)?',
  'If it is a conclusion, do verified facts make it follow? If yes, it is Verified; if no, Misleading.',
  'Does the relevant evidence pull in opposite directions? Then the claim is Contested.',
];

export const categoryMeta = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;
