import { REALISTIC } from '../engine/synthetic-students';
import { buildIndex, askEvidence } from '../domain/retrieval';
import { selectPushback } from '../domain/pushback';
import { CONFIG } from '../lib/config';
import type { Attempt } from '../state/attempts';
import { SAMPLE_CASE } from './cases';

export const DEMO_ATTEMPT_ID = 'demo-realistic';

/*
 * The judge demo attempt: the "realistic" synthetic student (dossier §12.1; brief §9.4). Its claim choices are the
 * engine test student; its written answers are illustrative. The C8 focus answer and the decision are dossier §12.1
 * verbatim; the other written answers were written for this demo and are labelled illustrative wherever shown.
 */
export function buildDemoAttempt(): Attempt {
  const kase = SAMPLE_CASE;
  const at = '2026-12-12T09:00:00.000Z';
  const claims = Object.fromEntries(
    Object.entries(REALISTIC.claims).map(([id, a]) => [
      id,
      { category: a.label, confidence: Math.round(a.confidence * 100), evidence: a.cited, note: '' },
    ]),
  );
  const labels = Object.fromEntries(
    Object.entries(REALISTIC.claims).map(([id, a]) => [
      id,
      { category: a.label!, confidence: Math.round(a.confidence * 100) },
    ]),
  );
  const index = buildIndex(kase.sources);
  const questions = ['What does Platform Q deduct from payment?', 'How many days until Platform Q pays?'];
  const reasons: Record<string, string> = {
    C2: 'The term sheet (E3 cl. 6) says 45 days. FastPay is in the press release, not the contract.',
    C5: 'No exhibit gives Pune demand figures. A count of partner groups is not demand growth.',
    C8: '₹11.5 lakh available is well short of the roughly ₹20 lakh the 45-day cycle ties up.',
    C7: 'The survey question never mentioned exclusivity, so 58% is not support for it.',
  };
  const pushbackItems = selectPushback(kase, labels);
  return {
    id: DEMO_ATTEMPT_ID,
    caseId: kase.id,
    classCode: CONFIG.judgeClassCode,
    alias: 'Synthetic student (realistic)',
    synthetic: true,
    createdAt: at,
    updatedAt: at,
    step: 0,
    showTimer: false,
    initial: { decision: 'Sign', confidence: 60, lockedAt: at },
    claims,
    queries: questions.map((question) => ({ question, answer: askEvidence(index, question), at })),
    pushbackItems,
    pushback: Object.fromEntries(
      pushbackItems.map((p) => [
        p.claimId,
        { choice: 'hold' as const, reason: reasons[p.claimId] ?? '', revised: {}, at },
      ]),
    ),
    omissions: [
      'Platform Q only buys up to 80 t "subject to demand", but the FPO must supply 60 t a month.',
      'Two-year lock-in with a ₹10 lakh penalty for leaving in year 1.',
    ],
    focus: {
      C4: {
        assumption: 'The ₹2 premium reaches members.',
        argument:
          'Platform Q pays the mandi price plus ₹2/kg (E3 cl. 5), so the price per kilogram is higher.',
        counterargument: '',
        limitation: '',
      },
      C7: {
        assumption: 'Support for selling online means support for exclusivity.',
        argument: '58% said yes, but the survey question did not mention exclusivity (E5).',
        counterargument: 'Four of the five largest growers oppose a two-year tie (E6).',
        limitation: '',
      },
      C8: {
        assumption: 'The memo assumes 45-day payment is affordable.',
        argument:
          'At 60 t and ₹22/kg the FPO waits about six weeks for roughly ₹12 lakh a month while paying members within 7 days. That ties up around ₹18–20 lakh, but E4 shows only ₹11.5 lakh available.',
        counterargument: 'The FPO could draw more credit.',
        limitation: 'E4 gives no information on whether the bank would raise the limit.',
      },
    },
    decision: {
      finalChoice: 'Sign only with changes',
      recommendation:
        'Do not sign in the current form. Ask for (1) payment within 7–10 days or a working-capital line from Platform Q, (2) a matching minimum-purchase commitment, and (3) no exit penalty in year 1. Pilot 20 t a month for one season, and survey members on exclusivity explicitly before any long-term commitment.',
      risks:
        'Asking for changes may lose the offer, and a one-season pilot delays any gain from the new channel.',
      nextSteps: 'Send Platform Q the three requested changes; run an explicit member survey on exclusivity.',
      confidence: 70,
    },
    submittedAt: at,
    reflection: '',
    assisted: {
      evidenceInterpretation: 6,
      omissionsFound: ['O1', 'O2'],
      focusReasoning: 8,
      decisionQuality: 10,
      status: 'illustrative',
    },
  };
}
