import { describe, expect, it } from 'vitest';
import sample from '../content/cases/sahyadri-valley-fpo.json';
import {
  aggregateClass,
  isNamedApprover,
  levelFor,
  relianceProfile,
  scoreAttempt,
  validateKey,
  validateResponse,
  type KeyCase,
} from './kasauti-scoring';
import { ACCEPT_ALL, HEDGER, PERFECT, REALISTIC, REJECT_ALL, SYNTHETIC_STUDENTS } from './synthetic-students';

// Port of the dossier's engine test run (§7.6, §8, §12.1). Every expected value below is printed in the dossier.
const kase = sample as unknown as KeyCase;
const r2 = (x: number) => Math.round(x * 100) / 100;
const r1 = (x: number) => Math.round(x * 10) / 10;

describe('five synthetic students (dossier §8): totals as published', () => {
  for (const s of SYNTHETIC_STUDENTS) {
    it(`${s.name} → ${s.published.toFixed(1)}`, () => {
      const r = scoreAttempt(kase, s.response);
      expect(r1(r.total!)).toBe(s.published);
    });
  }

  it('blanket trust, blanket rejection and hedging all score below 50 (dossier §8 headline)', () => {
    for (const s of [ACCEPT_ALL, REJECT_ALL, HEDGER]) expect(scoreAttempt(kase, s).total!).toBeLessThan(50);
  });
});

describe('the realistic student (dossier §12.1; brief §9.4: 72.69 total, 44.69 automatic)', () => {
  const r = scoreAttempt(kase, REALISTIC);
  it('totals', () => {
    expect(r2(r.total!)).toBe(72.69);
    expect(r2(r.automatic.total)).toBe(44.69);
    expect(r.assisted!.total).toBe(28);
    expect(r.level).toEqual({ level: 4, name: 'Strong' });
  });
  it('dimensions', () => {
    expect(r.automatic.d1).toBe(21.25);
    expect(r1(r.automatic.d2a)).toBe(7.8);
    expect(r.automatic.d2b).toBe(2.5);
    expect(r1(r.automatic.d4a)).toBe(9.2);
    expect(r1(r.automatic.d4b)).toBe(4.0);
    expect(r1(r.automatic.d4a + r.automatic.d4b)).toBe(13.2);
    expect(r1(r.dimensions[1]!.score!)).toBe(16.3);
    expect(r.dimensions[2]!.score).toBe(12);
  });
  it('diagnostics', () => {
    const d = r.diagnostics;
    expect(d.accuracy).toBe(0.8);
    expect(r2(d.meanConfidence)).toBe(0.84);
    expect(r2(d.gap)).toBe(0.04);
    expect(d.overTrust).toEqual({ n: 1, d: 5 });
    expect(d.underTrust).toEqual({ n: 0, d: 5 });
    expect(d.profile).toBe('Calibrated');
    expect(Math.round(d.brier * 1000) / 1000).toBe(0.096);
    expect(d.bands.find((b) => b.id === '90-100')).toMatchObject({ n: 7, correct: 7 });
    expect(d.bands.find((b) => b.id === '70-89')).toMatchObject({ n: 2, correct: 1 });
    expect(d.bands.find((b) => b.id === '50-69')).toMatchObject({ n: 1, correct: 0 });
  });
  it('claim outcomes', () => {
    const o = Object.fromEntries(r.claims.map((c) => [c.id, c.outcome]));
    expect(o.C4).toBe('over-trust');
    expect(o.C7).toBe('near-miss');
    expect(Object.values(o).filter((x) => x === 'correct')).toHaveLength(8);
    expect(r.claims.find((c) => c.id === 'C6')!.trapPassed).toBe(false);
    expect(r.claims.find((c) => c.id === 'C2')!.trapPassed).toBe(true);
  });
});

describe('gaming strategies (dossier §7.6)', () => {
  it('accept every claim: claim judgement 12.5, over-trust 5/5', () => {
    const r = scoreAttempt(kase, ACCEPT_ALL);
    expect(r.automatic.d1).toBe(12.5);
    expect(r.diagnostics.overTrust).toEqual({ n: 5, d: 5 });
  });
  it('reject every claim: under-trust 5/5', () => {
    expect(scoreAttempt(kase, REJECT_ALL).diagnostics.underTrust).toEqual({ n: 5, d: 5 });
  });
  it('hedge at 50%: calibration 4 of 15, and citing nothing fails the weak-source check', () => {
    const r = scoreAttempt(kase, HEDGER);
    expect(r.automatic.d4a + r.automatic.d4b).toBe(4);
    expect(r.automatic.d2b).toBe(0);
  });
  it('perfect answers: 55 automatic', () => {
    expect(scoreAttempt(kase, PERFECT).automatic.total).toBe(55);
  });
  it('is deterministic: two runs give the same score', () => {
    expect(scoreAttempt(kase, REALISTIC)).toEqual(scoreAttempt(kase, REALISTIC));
  });
});

describe('formulas (dossier §7.3)', () => {
  const run = (cited: string[]) =>
    scoreAttempt(kase, {
      claims: Object.fromEntries(kase.claims.map((c) => [c.id, { ...PERFECT.claims[c.id]!, cited }])),
    });
  it('blanket citations lose precision and both credibility checks', () => {
    const r = run(kase.sources.map((s) => s.id));
    expect(r.automatic.d2a).toBeCloseTo(5.833333);
    expect(r.automatic.d2b).toBe(0);
    expect(r.automatic.total).toBeLessThan(46);
  });
  it('repeating E5 earns no credibility points', () => {
    expect(run(['E5']).automatic.d2b).toBe(0);
    expect(run(['E5']).automatic.d2a).toBeCloseTo(0.833333);
  });
  it('empty or weak-only', () => {
    for (const ids of [[], ['E7', 'E8']]) expect(run(ids).automatic.total).toBe(40);
  });
  it('weak or unrelated extras break precision even alongside the right source', () => {
    for (const ids of [
      ['E3', 'E8'],
      ['E3', 'E5'],
    ]) {
      const c = run(ids).claims.find((x) => x.id === 'C2')!;
      expect(c.trapPassed).toBe(false);
      expect(c.decisiveCredit).toBe(0.75);
    }
  });
  it('one of two sources earns partial credit and duplicates never help', () => {
    for (const id of ['C4', 'C7', 'C8']) {
      const ids = kase.claims.find((c) => c.id === id)!.decisive_sources;
      const first = ids[0]!;
      expect(run([first, first]).claims.find((c) => c.id === id)!.decisiveCredit).toBe(0.75);
      expect(run(ids).claims.find((c) => c.id === id)!.decisiveCredit).toBe(1);
    }
    expect(run([]).claims.find((c) => c.id === 'C5')!.decisiveCredit).toBeNull();
    expect(scoreAttempt(kase, PERFECT).automatic.total).toBe(55);
  });
  it('decisive source cited but misread earns half credit', () => {
    const r = scoreAttempt(kase, {
      claims: { ...REALISTIC.claims, C1: { label: 'Contested', confidence: 0.5, cited: ['E1'] } },
    });
    expect(r.claims.find((c) => c.id === 'C1')!.decisiveCredit).toBe(0.5);
  });
  it('no assisted input: no total and no level', () => {
    const r = scoreAttempt(kase, { claims: REALISTIC.claims });
    expect(r.total).toBeNull();
    expect(r.level).toBeNull();
    expect(r2(r.automatic.total)).toBe(44.69);
  });
  it('levels (dossier §7.5)', () => {
    expect(levelFor(100).name).toBe('Excellent');
    expect(levelFor(85).name).toBe('Excellent');
    expect(levelFor(84.99).name).toBe('Strong');
    expect(levelFor(70).name).toBe('Strong');
    expect(levelFor(55).name).toBe('Proficient');
    expect(levelFor(40).name).toBe('Developing');
    expect(levelFor(39.99).name).toBe('Beginning');
  });
  it('reliance profiles (dossier §7.5, 20% threshold)', () => {
    expect(relianceProfile(0.2, 0.2)).toBe('Calibrated');
    expect(relianceProfile(0.4, 0)).toBe('Over-trusting');
    expect(relianceProfile(0, 0.4)).toBe('Over-rejecting');
    expect(relianceProfile(0.4, 0.4)).toBe('Inconsistent');
  });
});

describe('answer-key rules (dossier §7.7)', () => {
  it('the sample case fails validation only because no claim is approved yet (dossier §16.1)', () => {
    const v = validateKey(kase);
    expect(v.valid).toBe(false);
    expect(new Set(v.errors.map((e) => e.code))).toEqual(new Set(['not-approved']));
    expect(v.errors).toHaveLength(10);
  });
  it('passes once every claim has a named approver', () => {
    const approved = { ...kase, claims: kase.claims.map((c) => ({ ...c, approved_by: 'Prof. A. Example' })) };
    expect(validateKey(approved)).toMatchObject({ valid: true, errors: [] });
  });
  it('rejects placeholder approvals', () => {
    for (const p of ['', 'TBD', 'faculty', '[NAME]', '<name>', 'xx', null])
      expect(isNamedApprover(p)).toBe(false);
    expect(isNamedApprover('Dr R. Iyer')).toBe(true);
  });
  it('catches structural errors', () => {
    const broken = {
      ...kase,
      claims: kase.claims.slice(0, 8).map((c) => ({ ...c, approved_by: 'Prof. A. Example' })),
      focus_claims: ['C4'],
      omissions: [],
    };
    const codes = validateKey(broken).errors.map((e) => e.code);
    expect(codes).toEqual(expect.arrayContaining(['claim-count', 'focus-count', 'omission-count']));
  });
  it('validates responses', () => {
    expect(validateResponse(kase, REALISTIC).valid).toBe(true);
    const bad = validateResponse(kase, {
      claims: { ...REALISTIC.claims, C1: { label: 'Verified', confidence: 0.1, cited: ['E99'] } },
    });
    expect(bad.errors.map((e) => e.code)).toEqual(['answer-confidence', 'answer-cited-unknown']);
  });
});

describe('class aggregation', () => {
  it('counts outcomes per claim and ranks discussion claims by trust errors', () => {
    const results = [REALISTIC, ACCEPT_ALL, REJECT_ALL, HEDGER, PERFECT].map((s) => scoreAttempt(kase, s));
    const agg = aggregateClass(kase, results);
    expect(agg.n).toBe(5);
    const c4 = agg.claims.find((c) => c.id === 'C4')!;
    expect(c4.correct + c4.nearMiss + c4.overTrust + c4.underTrust).toBe(5);
    expect(agg.discussFirst).toHaveLength(3);
    expect(agg.traps.opportunities).toBe(10);
  });
});
