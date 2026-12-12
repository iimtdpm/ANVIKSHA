import type { Case, CategoryId } from './case';
import type { AssistedInput, EngineResponse } from '../engine/kasauti-scoring';

/*
 * SIMULATED class of 40 for the dashboard demo. Not student data.
 *
 * The original simulate-class.mjs was not available to this build, so this is a new seeded simulator, not a port.
 * Its per-claim outcome counts are fixed to the dossier's §12.2 table (n = 40), so the heatmap, the 63% mean
 * accuracy, the 36 of 80 weak-source traps and "Discuss first: C4, C6, C2" match the dossier by construction.
 * Everything else (which simulated student gets which outcome, confidences, citations and the illustrative
 * assisted points) comes from the seeded random draws below, and the resulting summary is whatever it is.
 */

export const SIM_SEED = 20261212;
export const SIM_N = 40;

type Counts = { correct: number; near?: number; over?: number; under?: number };
// Dossier §12.2, as counts out of 40.
export const DOSSIER_TABLE: Record<string, Counts> = {
  C1: { correct: 34, under: 6 },
  C2: { correct: 18, near: 8, over: 14 },
  C3: { correct: 37, under: 3 },
  C4: { correct: 10, near: 12, over: 18 },
  C5: { correct: 17, near: 12, over: 11 },
  C6: { correct: 24, under: 16 },
  C7: { correct: 15, near: 14, over: 11 },
  C8: { correct: 21, near: 6, over: 13 },
  C9: { correct: 36, under: 4 },
  C10: { correct: 38, under: 2 },
};
const TRAP_FALLS_PER_CLAIM = 18; // 36 of 80 opportunities across the two trap claims

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DISTRUST: CategoryId[] = ['Contradicted', 'Unsupported', 'Misleading', 'Contested'];
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export type SimulatedStudent = { alias: string; response: EngineResponse };

export function simulateClass(kase: Case, seed = SIM_SEED, n = SIM_N): SimulatedStudent[] {
  const rand = mulberry32(seed);
  const randn = () => {
    const u = Math.max(rand(), 1e-12);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  };
  const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)]!;

  const students = Array.from({ length: n }, () => ({
    trust: randn(),
    skill: randn(),
    base: clamp(0.83 + randn() * 0.06, 0.5, 1),
  }));
  const labels: CategoryId[][] = students.map(() => []);
  const outcomes: string[][] = students.map(() => []);

  kase.claims.forEach((claim, ci) => {
    const counts = DOSSIER_TABLE[claim.id];
    if (!counts) throw new Error(`No simulated difficulty for ${claim.id}`);
    const order = students.map((s, i) => ({ i, t: s.trust + randn() * 0.7, k: s.skill + randn() * 0.7 }));
    const sound = claim.key === 'Verified';
    const errors = sound ? (counts.under ?? 0) : (counts.over ?? 0);
    // Over-trust goes to the most trusting; under-trust to the least trusting.
    const byTrust = [...order].sort((a, b) => (sound ? a.t - b.t : b.t - a.t));
    const errored = new Set(byTrust.slice(0, errors).map((o) => o.i));
    const rest = order.filter((o) => !errored.has(o.i)).sort((a, b) => b.k - a.k);
    const correct = new Set(rest.slice(0, counts.correct).map((o) => o.i));
    for (const { i } of order) {
      let label: CategoryId;
      let outcome: string;
      if (errored.has(i)) {
        label = sound ? pick(DISTRUST) : 'Verified';
        outcome = sound ? 'under' : 'over';
      } else if (correct.has(i)) {
        label = claim.key as CategoryId;
        outcome = 'correct';
      } else {
        label = pick(DISTRUST.filter((d) => d !== claim.key));
        outcome = 'near';
      }
      labels[i]![ci] = label;
      outcomes[i]![ci] = outcome;
    }
  });

  // Exactly TRAP_FALLS_PER_CLAIM students per trap claim cite only the weak source; weaker students are likelier.
  const trapFallers = new Map<string, Set<number>>();
  for (const claim of kase.claims.filter((c) => c.weak_source_traps.length)) {
    const ranked = students
      .map((s, i) => ({ i, k: s.skill + randn() * 1.0 }))
      .sort((a, b) => a.k - b.k)
      .slice(0, TRAP_FALLS_PER_CLAIM);
    trapFallers.set(claim.id, new Set(ranked.map((r) => r.i)));
  }

  return students.map((s, i) => {
    const claims = Object.fromEntries(
      kase.claims.map((claim, ci) => {
        const outcome = outcomes[i]![ci]!;
        const confidence = clamp(
          Math.round((s.base + (outcome === 'correct' ? 0.03 : -0.04) + randn() * 0.08) * 10) / 10,
          0.2,
          1,
        );
        let cited: string[] = [];
        const pCite = outcome === 'correct' ? 0.8 : outcome === 'near' ? 0.6 : 0.3;
        if (claim.decisive_sources.length && rand() < pCite) cited = [claim.decisive_sources[0]!];
        if (trapFallers.get(claim.id)?.has(i)) cited = [claim.weak_source_traps[0]!];
        else if (claim.weak_source_traps.length && cited.length === 0 && claim.decisive_sources.length)
          cited = [claim.decisive_sources[0]!];
        return [claim.id, { label: labels[i]![ci]!, confidence, cited }];
      }),
    );
    const omissionIds = kase.omissions.map((o) => o.id);
    const nOmissions = clamp(Math.round(2 + s.skill * 0.8 + randn() * 0.7), 0, omissionIds.length);
    const shuffled = [...omissionIds].sort(() => rand() - 0.5);
    const assisted: AssistedInput = {
      evidenceInterpretation: clamp(Math.round(5.5 + s.skill * 1.5 + randn()), 0, 10),
      omissionsFound: shuffled.slice(0, nOmissions),
      focusReasoning: clamp(Math.round(7 + s.skill * 2 + randn() * 1.5), 0, 12),
      decisionQuality: clamp(Math.round(9.5 + s.skill * 2 + randn() * 1.5), 0, 15),
      status: 'illustrative',
    };
    return { alias: `Simulated student ${String(i + 1).padStart(2, '0')}`, response: { claims, assisted } };
  });
}
