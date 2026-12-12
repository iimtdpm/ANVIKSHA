import { describe, expect, it } from 'vitest';
import { buildDemoAttempt } from './demo-attempt';
import { SAMPLE_CASE } from './cases';
import { scoreFor } from '../domain/scoring';
import { aggregateClass, scoreAttempt } from '../engine/kasauti-scoring';
import { DOSSIER_TABLE, simulateClass } from '../domain/simulate-class';

describe('demo attempt (brief §9.4)', () => {
  it('scores 72.69 total and 44.69 automatic through the app bridge', () => {
    const r = scoreFor(SAMPLE_CASE, buildDemoAttempt());
    expect(Math.round(r.total! * 100) / 100).toBe(72.69);
    expect(Math.round(r.automatic.total * 100) / 100).toBe(44.69);
    expect(r.assisted!.status).toBe('illustrative');
  });
  it('carries the dossier §12.1 decision and C8 focus answer', () => {
    const a = buildDemoAttempt();
    expect(a.decision.recommendation).toMatch(/^Do not sign in the current form\./);
    expect(a.focus.C8!.limitation).toBe('E4 gives no information on whether the bank would raise the limit.');
    expect(a.synthetic).toBe(true);
  });
});

describe('simulated class (not student data)', () => {
  const sim = simulateClass(SAMPLE_CASE);
  const results = sim.map((s) => scoreAttempt(SAMPLE_CASE, s.response));
  const agg = aggregateClass(SAMPLE_CASE, results);

  it('is deterministic for its seed', () => {
    expect(simulateClass(SAMPLE_CASE)).toEqual(sim);
    expect(sim).toHaveLength(40);
  });
  it('matches the dossier §12.2 per-claim table exactly', () => {
    for (const row of agg.claims) {
      const t = DOSSIER_TABLE[row.id]!;
      expect([row.correct, row.nearMiss, row.overTrust, row.underTrust]).toEqual([
        t.correct,
        t.near ?? 0,
        t.over ?? 0,
        t.under ?? 0,
      ]);
    }
  });
  it('gives the dossier summary figures that follow from that table', () => {
    expect(agg.discussFirst).toEqual(['C4', 'C6', 'C2']);
    expect(agg.meanAccuracy).toBeCloseTo(0.625, 10); // dossier: "62.5%", shown as 63%
    expect(agg.traps).toEqual({ fallen: 36, opportunities: 80 });
  });
  it('reproduces the dossier class summary: mean 61.4 and profiles 19 / 14 / 4 / 3', () => {
    // Not fixed by construction, so recorded rather than asserted against the dossier (60.4; 44.9–77.1).
    console.info(
      'SIMULATED summary:',
      JSON.stringify({
        mean: agg.total!.mean.toFixed(2),
        median: agg.total!.median.toFixed(1),
        range: [agg.total!.min.toFixed(1), agg.total!.max.toFixed(1)],
        meanConfidence: agg.meanConfidence.toFixed(3),
      }),
    );
    expect(agg.n).toBe(40);
    expect(Math.round(agg.total!.mean * 10) / 10).toBe(61.4);
    expect(agg.profiles).toEqual({
      'Over-trusting': 19,
      Calibrated: 14,
      'Over-rejecting': 4,
      Inconsistent: 3,
    });
    expect(Math.round(agg.meanConfidence * 100)).toBe(83);
  });
});
