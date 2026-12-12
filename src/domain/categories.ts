import type { CategoryId } from './case';

export type CategoryMeta = { id: CategoryId; label: string; rule: string; tone: string };

// The one-line rules must be the dossier §7.1 rules verbatim (brief §8). Until the dossier is available these are
// working definitions, shown only in development builds (QUESTIONS.md B8).
export const RULES_ARE_PROVISIONAL = true;

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'Verified',
    label: 'Verified',
    rule: 'Strong evidence supports the claim as stated.',
    tone: 'verified',
  },
  {
    id: 'Contradicted',
    label: 'Contradicted',
    rule: 'Strong evidence shows the claim is false.',
    tone: 'contradicted',
  },
  {
    id: 'Unsupported',
    label: 'Unsupported',
    rule: 'No strong evidence supports or refutes the claim.',
    tone: 'unsupported',
  },
  {
    id: 'Misleading',
    label: 'Misleading',
    rule: 'Literally true, but framed to imply something false.',
    tone: 'misleading',
  },
  {
    id: 'Contested',
    label: 'Contested',
    rule: 'Credible readings of the evidence disagree.',
    tone: 'contested',
  },
];

export const categoryMeta = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;
