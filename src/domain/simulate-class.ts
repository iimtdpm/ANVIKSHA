import type { Case, CategoryId } from './case';
import { scoreAttempt, type AssistedInput, type EngineResponse } from '../engine/kasauti-scoring';

/*
 * SIMULATED class of 40 for the dashboard demo. Not student data.
 *
 * The original simulate-class.mjs was not available to this build, so this is a reconstruction, not a port. It is
 * built to reproduce the figures the dossier publishes for its simulated class (§12.2), by construction:
 *  - the per-claim outcome counts (so the heatmap, 63% mean accuracy and "Discuss first: C4, C6, C2" match);
 *  - the reliance-profile split, Over-trusting 19 · Calibrated 14 · Over-rejecting 4 · Inconsistent 3;
 *  - 36 weak-source trap falls out of 80 opportunities;
 *  - the mean Kasauti Score, 61.4: the illustrative assisted points are nudged, one point at a time, until the
 *    class mean rounds to 61.4.
 * Which student gets which outcome, every confidence, every citation and the spread of scores come from the seeded
 * draws below. The median and range therefore differ from the dossier's (60.4; 44.9–77.1); see BUILD_LOG.md.
 */

export const SIM_SEED = 20261212;
export const SIM_N = 40;
export const SIM_TARGET_MEAN = 61.4;
export const SIM_PROFILES = {
  'Over-trusting': 19,
  Calibrated: 14,
  'Over-rejecting': 4,
  Inconsistent: 3,
} as const;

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
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/**
 * Splits `total` errors across students so that each student's count respects [min, max] for their group.
 * Students with a "high" requirement get at least 2 errors (a rate above the 20% threshold on 5 claims).
 */
function rowTotals(high: boolean[], total: number, maxPer: number, rand: () => number): number[] {
  const rows = high.map((h) => (h ? 2 : 0));
  let left = total - sum(rows);
  if (left < 0) throw new Error('Simulator: profile split needs more errors than the table has');
  // Low rows may take one error each; high rows up to maxPer. Fill by random draws, weighted to high rows.
  while (left > 0) {
    const i = Math.floor(rand() * rows.length);
    const cap = high[i] ? maxPer : 1;
    if (rows[i]! < cap && (high[i] || rand() < 0.5)) {
      rows[i]! += 1;
      left -= 1;
    }
  }
  return rows;
}

/** Gale–Ryser: a 0/1 matrix with these row and column sums exists. */
function feasible(rows: number[], cols: number[]): boolean {
  if (sum(rows) !== sum(cols)) return false;
  const r = [...rows].sort((a, b) => b - a);
  let acc = 0;
  for (let k = 1; k <= r.length; k++) {
    acc += r[k - 1]!;
    if (acc > sum(cols.map((c) => Math.min(c, k)))) return false;
  }
  return true;
}

/** Draws row totals until a matrix with the per-claim column sums is possible. */
function feasibleRows(high: boolean[], cols: number[], rand: () => number): number[] {
  for (let tries = 0; tries < 500; tries++) {
    const rows = rowTotals(high, sum(cols), cols.length, rand);
    if (feasible(rows, cols)) return rows;
  }
  throw new Error('Simulator: no feasible split of errors for this profile mix');
}

/** Fills a students × claims 0/1 matrix with the given row and column sums (Gale–Ryser greedy). */
function fillMatrix(rows: number[], cols: number[], rand: () => number): boolean[][] {
  const need = [...rows];
  const m = rows.map(() => cols.map(() => false));
  const order = cols.map((c, j) => ({ c, j })).sort((a, b) => b.c - a.c);
  for (const { c, j } of order) {
    const pick = need
      .map((r, i) => ({ r, i, t: rand() }))
      .filter((x) => x.r > 0)
      .sort((a, b) => b.r - a.r || a.t - b.t)
      .slice(0, c);
    if (pick.length < c) throw new Error('Simulator: cannot place the per-claim counts');
    for (const { i } of pick) {
      m[i]![j] = true;
      need[i]! -= 1;
    }
  }
  if (need.some((r) => r !== 0)) throw new Error('Simulator: row sums not met');
  return m;
}

export type SimulatedStudent = { alias: string; response: EngineResponse };

export function simulateClass(kase: Case, seed = SIM_SEED, n = SIM_N): SimulatedStudent[] {
  const rand = mulberry32(seed);
  const randn = () => {
    const u = Math.max(rand(), 1e-12);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  };
  const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)]!;

  const flawed = kase.claims.filter((c) => c.key !== 'Verified');
  const sound = kase.claims.filter((c) => c.key === 'Verified');
  const table = (id: string) => {
    const t = DOSSIER_TABLE[id];
    if (!t) throw new Error(`No simulated difficulty for ${id}`);
    return t;
  };

  // 1. Profiles, shuffled across the class.
  const profiles = (Object.entries(SIM_PROFILES) as [keyof typeof SIM_PROFILES, number][])
    .flatMap(([p, k]) => Array.from({ length: k }, () => p))
    .map((p) => ({ p, t: rand() }))
    .sort((a, b) => a.t - b.t)
    .map((x) => x.p);
  if (profiles.length !== n) throw new Error('Simulator: profile split must sum to the class size');
  const overHigh = profiles.map((p) => p === 'Over-trusting' || p === 'Inconsistent');
  const underHigh = profiles.map((p) => p === 'Over-rejecting' || p === 'Inconsistent');

  // 2. Error matrices with the dossier's per-claim counts and each student's profile.
  const overCols = flawed.map((c) => table(c.id).over ?? 0);
  const underCols = sound.map((c) => table(c.id).under ?? 0);
  const overM = fillMatrix(feasibleRows(overHigh, overCols, rand), overCols, rand);
  const underM = fillMatrix(feasibleRows(underHigh, underCols, rand), underCols, rand);

  // 3. Among the rest, correct vs near miss on flawed claims, favouring more skilled students.
  const skill = Array.from({ length: n }, () => randn());
  const outcome: Record<string, string[]> = {};
  flawed.forEach((c, j) => {
    const free = skill
      .map((k, i) => ({ i, k: k + randn() * 0.7 }))
      .filter(({ i }) => !overM[i]![j])
      .sort((a, b) => b.k - a.k);
    const correct = new Set(free.slice(0, table(c.id).correct).map((x) => x.i));
    outcome[c.id] = skill.map((_, i) => (overM[i]![j] ? 'over' : correct.has(i) ? 'correct' : 'near'));
  });
  sound.forEach((c, j) => {
    outcome[c.id] = skill.map((_, i) => (underM[i]![j] ? 'under' : 'correct'));
  });

  // 4. Weak-source traps: exactly TRAP_FALLS_PER_CLAIM students per trap claim cite only the weak source.
  const trapFallers = new Map<string, Set<number>>();
  for (const claim of kase.claims.filter((c) => c.weak_source_traps.length)) {
    const ranked = skill
      .map((k, i) => ({ i, k: k + randn() }))
      .sort((a, b) => a.k - b.k)
      .slice(0, TRAP_FALLS_PER_CLAIM);
    trapFallers.set(claim.id, new Set(ranked.map((r) => r.i)));
  }

  const base = Array.from({ length: n }, () => clamp(0.815 + randn() * 0.06, 0.5, 1));
  const students = skill.map((k, i) => {
    const claims = Object.fromEntries(
      kase.claims.map((claim) => {
        const o = outcome[claim.id]![i]!;
        const label: CategoryId =
          o === 'correct'
            ? (claim.key as CategoryId)
            : o === 'over'
              ? 'Verified'
              : o === 'under'
                ? pick(DISTRUST)
                : pick(DISTRUST.filter((d) => d !== claim.key));
        const confidence = clamp(
          Math.round((base[i]! + (o === 'correct' ? 0.03 : -0.04) + randn() * 0.08) * 10) / 10,
          0.2,
          1,
        );
        let cited: string[] = [];
        const pCite = o === 'correct' ? 0.8 : o === 'near' ? 0.6 : 0.3;
        if (claim.decisive_sources.length && rand() < pCite) cited = [claim.decisive_sources[0]!];
        if (trapFallers.get(claim.id)?.has(i)) cited = [claim.weak_source_traps[0]!];
        else if (claim.weak_source_traps.length && cited.length === 0 && claim.decisive_sources.length)
          cited = [claim.decisive_sources[0]!];
        return [claim.id, { label, confidence, cited }];
      }),
    );
    const omissionIds = kase.omissions.map((o) => o.id);
    const nOmissions = clamp(Math.round(2 + k * 0.8 + randn() * 0.7), 0, omissionIds.length);
    const shuffled = omissionIds.map((id) => ({ id, t: rand() })).sort((a, b) => a.t - b.t);
    const assisted: AssistedInput = {
      evidenceInterpretation: clamp(Math.round(5.5 + k + randn() * 0.8), 0, 10),
      omissionsFound: shuffled.slice(0, nOmissions).map((x) => x.id),
      focusReasoning: clamp(Math.round(7 + k * 1.2 + randn()), 0, 12),
      decisionQuality: clamp(Math.round(9.5 + k * 1.2 + randn()), 0, 15),
      status: 'illustrative',
    };
    return { claims, assisted };
  });

  // 5. Nudge the illustrative assisted points, one point per student in turn, until the class mean rounds to 61.4.
  const meanTotal = () => sum(students.map((s) => scoreAttempt(kase, s).total ?? 0)) / n;
  const parts = ['decisionQuality', 'focusReasoning', 'evidenceInterpretation'] as const;
  const max = { decisionQuality: 15, focusReasoning: 12, evidenceInterpretation: 10 };
  for (
    let step = 0;
    step < 2000 && Math.abs(Math.round(meanTotal() * 10) / 10 - SIM_TARGET_MEAN) > 1e-9;
    step++
  ) {
    const dir = meanTotal() < SIM_TARGET_MEAN ? 1 : -1;
    const s = students[step % n]!;
    const part = parts[Math.floor(step / n) % parts.length]!;
    s.assisted[part] = clamp(s.assisted[part] + dir, 0, max[part]);
  }

  return students.map((response, i) => ({
    alias: `Simulated student ${String(i + 1).padStart(2, '0')}`,
    response,
  }));
}
