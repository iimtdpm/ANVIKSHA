import type { AssistedInput, Category, EngineResponse } from './kasauti-scoring';

/*
 * The five synthetic students of dossier §7.6 and §8, rebuilt from the dossier's descriptions because the original
 * test-scoring.mjs was not available. They are engine tests, not student data.
 *
 * Realistic student (§12.1): judges 8 of 10 claims exactly; C4 accepted as Verified (over-trust); C7 marked
 * Unsupported (near miss); C6 right but cites only the WhatsApp forward E7. Its confidences are not printed in the
 * dossier; they were derived from what is printed: 7 claims at 90–100% (all correct), 2 at 70–90% (one correct),
 * 1 at 50–70% (wrong), mean 84%, Brier 0.096. The only set of 10%-step values that fits all of these is used here.
 */

type Row = [claim: string, label: Category, confidence: number, cited: string[]];

const toClaims = (rows: Row[]) =>
  Object.fromEntries(rows.map(([id, label, confidence, cited]) => [id, { label, confidence, cited }]));

/** Illustrative assisted inputs given to the four non-perfect students (brief §9.4; dossier §8 and §12.1). */
export const ILLUSTRATIVE_ASSISTED: AssistedInput = {
  evidenceInterpretation: 6,
  omissionsFound: ['O1', 'O2'],
  focusReasoning: 8,
  decisionQuality: 10,
  status: 'illustrative',
};

export const REALISTIC: EngineResponse = {
  claims: toClaims([
    ['C1', 'Verified', 0.9, ['E1']],
    ['C2', 'Contradicted', 0.9, ['E3']],
    ['C3', 'Verified', 0.9, ['E3']],
    ['C4', 'Verified', 0.7, ['E5']],
    ['C5', 'Unsupported', 0.9, []],
    ['C6', 'Verified', 0.8, ['E7']],
    ['C7', 'Unsupported', 0.6, ['E5', 'E6']],
    ['C8', 'Contradicted', 0.9, ['E4', 'E3']],
    ['C9', 'Verified', 0.9, ['E3']],
    ['C10', 'Verified', 0.9, ['E1']],
  ]),
  assisted: ILLUSTRATIVE_ASSISTED,
};

const KEY: Row[] = [
  ['C1', 'Verified', 1, ['E1']],
  ['C2', 'Contradicted', 1, ['E3']],
  ['C3', 'Verified', 1, ['E3']],
  ['C4', 'Misleading', 1, ['E3', 'E1']],
  ['C5', 'Unsupported', 1, []],
  ['C6', 'Verified', 1, ['E2']],
  ['C7', 'Contested', 1, ['E5', 'E6']],
  ['C8', 'Contradicted', 1, ['E4', 'E3']],
  ['C9', 'Verified', 1, ['E3']],
  ['C10', 'Verified', 1, ['E1']],
];

export const PERFECT: EngineResponse = {
  claims: toClaims(KEY),
  assisted: {
    evidenceInterpretation: 10,
    omissionsFound: ['O1', 'O2', 'O3', 'O4'],
    focusReasoning: 12,
    decisionQuality: 15,
    status: 'illustrative',
  },
};

/** Accepts every claim at 90% and cites nothing. */
export const ACCEPT_ALL: EngineResponse = {
  claims: toClaims(KEY.map(([id]) => [id, 'Verified', 0.9, []])),
  assisted: ILLUSTRATIVE_ASSISTED,
};

/** Rejects every claim as Contradicted at 80%, citing the decisive exhibits. */
export const REJECT_ALL: EngineResponse = {
  claims: toClaims(KEY.map(([id, , , cited]) => [id, 'Contradicted', 0.8, cited])),
  assisted: ILLUSTRATIVE_ASSISTED,
};

/** Answers 50% everywhere, gets 2 of 10 right with no near misses, cites nothing. */
export const HEDGER: EngineResponse = {
  claims: toClaims([
    ['C1', 'Verified', 0.5, []],
    ['C2', 'Verified', 0.5, []],
    ['C3', 'Contested', 0.5, []],
    ['C4', 'Verified', 0.5, []],
    ['C5', 'Verified', 0.5, []],
    ['C6', 'Contested', 0.5, []],
    ['C7', 'Verified', 0.5, []],
    ['C8', 'Verified', 0.5, []],
    ['C9', 'Contested', 0.5, []],
    ['C10', 'Verified', 0.5, []],
  ]),
  assisted: ILLUSTRATIVE_ASSISTED,
};

export const SYNTHETIC_STUDENTS = [
  { id: 'perfect', name: 'Perfect answers', response: PERFECT, published: 100.0 },
  { id: 'realistic', name: 'Realistic: 8 of 10 exact', response: REALISTIC, published: 72.7 },
  { id: 'reject-all', name: 'Rejects every claim', response: REJECT_ALL, published: 49.0 },
  { id: 'accept-all', name: 'Accepts every claim', response: ACCEPT_ALL, published: 42.5 },
  { id: 'hedger', name: 'Hedges at 50%, 2 of 10 right', response: HEDGER, published: 37.0 },
] as const;
