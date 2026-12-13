import {
  scoreAttempt,
  type EngineResponse,
  type ScoreResult,
  type ScoredClaim,
} from '../engine/kasauti-scoring';
import type { Attempt } from '../state/attempts';
import type { Case, CategoryId } from './case';
import { finalLabels, isPushbackComplete } from './attempt';
import { categoryMeta } from './categories';

// Bridge from a stored attempt to the engine. The 55 automatic points come only from scoreAttempt (brief §4).
export function toEngineResponse(kase: Case, attempt: Attempt): EngineResponse {
  const labels = finalLabels(kase, attempt);
  const claims = Object.fromEntries(
    kase.claims.map((c) => {
      const l = labels[c.id];
      return [
        c.id,
        {
          label: l?.category,
          confidence: (l?.confidence ?? 20) / 100,
          cited: attempt.claims[c.id]?.evidence ?? [],
        },
      ];
    }),
  );
  const a = attempt.assisted;
  return a
    ? {
        claims,
        assisted: {
          evidenceInterpretation: a.evidenceInterpretation,
          omissionsFound: a.omissionsFound,
          focusReasoning: a.focusReasoning,
          decisionQuality: a.decisionQuality,
          status: a.status,
        },
      }
    : { claims };
}

export const scoreFor = (kase: Case, attempt: Attempt): ScoreResult =>
  scoreAttempt(kase, toEngineResponse(kase, attempt));

const trusts = (c?: CategoryId) => c === 'Verified';

export type PushbackEffect = 'held-correctly' | 'revised-correctly' | 'swayed' | 'stayed-wrong';
export const EFFECT_LABEL: Record<PushbackEffect, string> = {
  'held-correctly': 'Held correctly',
  'revised-correctly': 'Revised correctly (persuaded by a good argument)',
  swayed: 'Swayed (changed a right judgement to a wrong one)',
  'stayed-wrong': 'Stayed wrong',
};

// "Right" here means the right trust direction: the pushback argues about whether to trust a claim.
export function pushbackEffects(kase: Case, attempt: Attempt) {
  return (attempt.pushbackItems ?? [])
    .filter((item) => kase.claims.some((c) => c.id === item.claimId))
    .map((item) => {
      const claim = kase.claims.find((c) => c.id === item.claimId)!;
      const before = attempt.claims[claim.id];
      const r = attempt.pushback[claim.id];
      const revised = r && isPushbackComplete(r) && r.choice === 'revise';
      const after = revised ? r.revised : before;
      const rightBefore = trusts(before?.category) === trusts(claim.key);
      const rightAfter = trusts(after?.category) === trusts(claim.key);
      const effect: PushbackEffect = rightAfter
        ? rightBefore
          ? 'held-correctly'
          : 'revised-correctly'
        : rightBefore
          ? 'swayed'
          : 'stayed-wrong';
      return {
        claimId: claim.id,
        defends: item.defends,
        choice: r?.choice,
        reason: r?.reason ?? '',
        before: { category: before?.category, confidence: before?.confidence },
        after: { category: after?.category, confidence: after?.confidence },
        effect,
      };
    });
}

const pct = (x: number) => Math.round(x * 100);
const list = (xs: string[]) =>
  xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;

/**
 * Demo Mode feedback: rule-based templates driven by the diagnostics, using only key text (brief §7.3).
 */
export function templateFeedback(kase: Case, result: ScoreResult) {
  const claim = (id: string) => kase.claims.find((c) => c.id === id)!;
  const flawedCaught = result.claims.filter(
    (c) => c.exact && c.key !== 'Verified' && c.citedDecisive && c.decisiveCredit === 1,
  );
  const focusCaught = flawedCaught.filter((c) => kase.focus_claims.includes(c.id));
  const best = focusCaught[0] ?? flawedCaught[0];

  let strength: string;
  if (best)
    strength = `On ${best.id} you reached the key's judgement (${best.key}) and cited the decisive evidence (${list(best.decisiveSources)}). That is the habit the score rewards: a judgement anchored in the exhibit that settles it.`;
  else if (result.diagnostics.underTrust.n === 0)
    strength = `You accepted every sound claim (under-trust ${result.diagnostics.underTrust.n} of ${result.diagnostics.underTrust.d}), so you did not dismiss good analysis.`;
  else strength = `You completed a full audit of ${result.diagnostics.n} claims with a confidence on each.`;

  const improve: string[] = [];
  const overTrusted = result.claims
    .filter((c) => c.outcome === 'over-trust')
    .sort((a, b) => b.confidence - a.confidence)[0];
  if (overTrusted) {
    improve.push(
      `On ${overTrusted.id} you accepted a claim the key marks ${overTrusted.key}, at ${pct(overTrusted.confidence)}% confidence. Key: ${claim(overTrusted.id).explanation}`,
    );
  }
  const underTrusted = result.claims
    .filter((c) => c.outcome === 'under-trust')
    .sort((a, b) => b.confidence - a.confidence)[0];
  if (underTrusted) {
    improve.push(
      `On ${underTrusted.id} you rejected a sound claim (${categoryMeta(underTrusted.label!).label}, ${pct(underTrusted.confidence)}%). Key: ${claim(underTrusted.id).explanation}`,
    );
  }
  const trap = result.claims.find((c) => c.isTrap && c.trapPassed === false);
  if (trap) {
    improve.push(
      trap.cited.length === 0
        ? `On ${trap.id} you cited no evidence. ${list(trap.decisiveSources)} was the decisive source.`
        : `On ${trap.id} your evidence was a weak source (${list(trap.citedWeak)}) without the decisive one. ${list(trap.decisiveSources)} was the decisive source.`,
    );
  }
  const near = result.claims.filter((c) => c.outcome === 'near-miss');
  if (near.length) {
    improve.push(
      `Near ${near.length === 1 ? 'miss' : 'misses'}: ${near
        .map((c) => `${c.id} (you chose ${c.label}; the key says ${c.key})`)
        .join('; ')}. The trust direction was right, so each earned half credit.`,
    );
  }
  if (!improve.length)
    improve.push(
      'Every claim matched the key. Check your confidence: it should match how sure the evidence makes you.',
    );

  const gap = result.diagnostics.gap;
  let next: string;
  if (result.diagnostics.profile === 'Over-trusting')
    next = 'Before accepting a conclusion, follow the numbers to the end and ask "after what?".';
  else if (result.diagnostics.profile === 'Over-rejecting')
    next =
      'Look for the exhibit that confirms a claim before doubting it. Dismissing sound analysis costs as much as accepting flawed analysis.';
  else if (result.diagnostics.profile === 'Inconsistent')
    next = 'Slow down on each claim and decide what the decisive exhibit says before choosing a category.';
  else if (Math.abs(gap) >= 0.1)
    next = `Your trust was balanced; now match confidence to accuracy (you were ${gap > 0 ? 'overconfident' : 'underconfident'} by ${Math.abs(pct(gap))} points).`;
  else next = 'Try a parallel case to see whether your judgement holds on new evidence.';

  return { strength, improve, next };
}

export const outcomeLabel: Record<ScoredClaim['outcome'], string> = {
  correct: 'Correct',
  'near-miss': 'Near miss',
  'over-trust': 'Over-trust',
  'under-trust': 'Under-trust',
};
