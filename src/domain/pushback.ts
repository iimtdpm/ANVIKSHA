import type { Case } from './case';
import { isSound } from './categories';
import type { CategoryId } from './case';

export type ClaimLabel = { category: CategoryId; confidence: number };
export type PushbackItem = { claimId: string; line: string; defends: 'flawed' | 'sound' };

// Brief §7.2 step 6. Up to three claims: first flawed claims the student rejected (did not mark Verified), highest
// confidence first; then sound claims the student rejected. The counter-argument is the case file's pushback line.
export function selectPushback(
  c: Case,
  labels: Record<string, ClaimLabel | undefined>,
  max = 3,
): PushbackItem[] {
  const order = new Map(c.claims.map((cl, i) => [cl.id, i]));
  const rejected = c.claims.filter((cl) => {
    const l = labels[cl.id];
    return l !== undefined && l.category !== 'Verified';
  });
  const byConfidence = (a: { id: string }, b: { id: string }) =>
    labels[b.id]!.confidence - labels[a.id]!.confidence || order.get(a.id)! - order.get(b.id)!;

  const flawed = rejected
    .filter((cl) => !isSound(cl) && cl.pushback.defend_flawed)
    .sort(byConfidence)
    .map((cl) => ({ claimId: cl.id, line: cl.pushback.defend_flawed!, defends: 'flawed' as const }));
  const sound = rejected
    .filter((cl) => isSound(cl) && cl.pushback.defend_sound)
    .sort(byConfidence)
    .map((cl) => ({ claimId: cl.id, line: cl.pushback.defend_sound!, defends: 'sound' as const }));
  return [...flawed, ...sound].slice(0, max);
}
