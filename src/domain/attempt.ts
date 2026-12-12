import type { Case, CategoryId } from './case';
import type { Attempt, ClaimWork, PushbackResponse } from '../state/attempts';

export const STEPS = [
  'Brief',
  'Commit first',
  'AI memo',
  'Audit',
  'Evidence Room',
  'Pushback',
  'What did the AI miss?',
  'Focus reasoning',
  'Decision',
] as const;

export const MAX_RECOMMENDATION_WORDS = 150;

export const isClaimComplete = (w?: ClaimWork) => w?.category !== undefined && w?.confidence !== undefined;
export const allClaimsComplete = (c: Case, a: Attempt) =>
  c.claims.every((cl) => isClaimComplete(a.claims[cl.id]));

export const isPushbackComplete = (r?: PushbackResponse) =>
  !!r?.choice &&
  r.reason.trim().length > 0 &&
  (r.choice === 'hold' || (r.revised.category !== undefined && r.revised.confidence !== undefined));

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

// Final labels: the audit label, replaced by a completed pushback revision where there is one.
export function finalLabels(
  c: Case,
  a: Attempt,
): Record<string, { category: CategoryId; confidence: number } | undefined> {
  return Object.fromEntries(
    c.claims.map((cl) => {
      const w = a.claims[cl.id];
      const r = a.pushback[cl.id];
      if (r && isPushbackComplete(r) && r.choice === 'revise')
        return [cl.id, { category: r.revised.category!, confidence: r.revised.confidence! }];
      return [cl.id, isClaimComplete(w) ? { category: w!.category!, confidence: w!.confidence! } : undefined];
    }),
  );
}

export function canAdvance(step: number, c: Case, a: Attempt): boolean {
  switch (step) {
    case 1:
      return !!a.initial;
    case 3:
      return allClaimsComplete(c, a);
    case 5:
      return (a.pushbackItems ?? []).every((p) => isPushbackComplete(a.pushback[p.claimId]));
    default:
      return true;
  }
}

export const canSubmit = (a: Attempt) =>
  !!a.decision.finalChoice &&
  a.decision.confidence !== undefined &&
  wordCount(a.decision.recommendation) > 0 &&
  wordCount(a.decision.recommendation) <= MAX_RECOMMENDATION_WORDS;
