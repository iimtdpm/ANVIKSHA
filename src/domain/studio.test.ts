import { describe, expect, it } from 'vitest';
import { SAMPLE_CASE } from '../content/cases';
import draft from '../content/cases/drafts/koravali-weavers.draft.json';
import { CaseSchema, type Case } from './case';
import {
  approveClaim,
  blankCase,
  checkCase,
  claimMix,
  copyCase,
  editClaim,
  memoMarkers,
  nextId,
  publish,
  slugify,
  uniqueId,
} from './studio';
import { attemptsCsv, claimsCsv, pct, simulatedRows, summarise, toCsv } from './dashboard';

const approveAll = (k: Case, name = 'Prof. A. Rao'): Case => ({
  ...k,
  claims: k.claims.map((c) => approveClaim(c, name, '2026-12-12T10:00:00.000Z')),
});

describe('Case Studio: the publish gate (brief §7.4)', () => {
  it('the sample case is blocked only by the missing approvals', () => {
    const check = checkCase(copyCase(SAMPLE_CASE, 'copy'));
    expect(check.status).toBe('draft');
    expect(check.ruleErrors).toEqual([]);
    expect(check.unapproved).toHaveLength(10);
    expect(check.canPublish).toBe(false);
    expect(() => publish(copyCase(SAMPLE_CASE, 'copy'))).toThrow();
  });

  it('opens once every claim is approved by a named person, and not before', () => {
    const k = copyCase(SAMPLE_CASE, 'copy');
    const nine = { ...k, claims: k.claims.map((c, i) => (i < 9 ? approveClaim(c, 'Prof. A. Rao') : c)) };
    expect(checkCase(nine).canPublish).toBe(false);
    expect(checkCase(nine).unapproved).toEqual(['C10']);
    const all = approveAll(k);
    expect(checkCase(all).canPublish).toBe(true);
    const published = publish(all);
    expect(published.status).toBe('published');
    expect(checkCase(published).status).toBe('published');
    expect(CaseSchema.safeParse(published).success).toBe(true);
  });

  it('rejects placeholder approvers', () => {
    const c = SAMPLE_CASE.claims[0]!;
    for (const name of ['', 'TBD', 'faculty', '[name]', 'x']) expect(() => approveClaim(c, name)).toThrow();
  });

  it('editing an approved claim withdraws its approval', () => {
    const approved = approveClaim(SAMPLE_CASE.claims[0]!, 'Prof. A. Rao');
    const edited = editClaim(approved, { text: 'Changed.' });
    expect(edited.approved_by).toBeNull();
    expect(edited.approved_at).toBeNull();
  });

  it('a broken rule is reported as a validation error, separate from approvals', () => {
    const k = approveAll(copyCase(SAMPLE_CASE, 'copy'));
    const broken = { ...k, claims: k.claims.slice(0, 9) };
    const check = checkCase(broken);
    expect(check.status).toBe('errors');
    expect(check.ruleErrors.map((e) => e.code)).toContain('claim-count');
    expect(check.canPublish).toBe(false);
  });

  it('copies clear approvals and never carry the published status', () => {
    const copy = copyCase(publish(approveAll(copyCase(SAMPLE_CASE, 'a'))), 'b');
    expect(copy.status).toBe('draft');
    expect(copy.claims.every((c) => c.approved_by === null)).toBe(true);
  });

  it('the pre-generated AI draft is schema-valid and blocked only by approvals', () => {
    const k = CaseSchema.parse(draft);
    const check = checkCase(k);
    expect(check.ruleErrors).toEqual([]);
    expect(check.unapproved).toHaveLength(10);
  });

  it('the claim-mix panel reports each rule', () => {
    const mix = claimMix(SAMPLE_CASE);
    expect(mix.counts).toEqual({ Verified: 5, Contradicted: 2, Unsupported: 1, Misleading: 1, Contested: 1 });
    expect(mix.rules.every((r) => r.ok)).toBe(true);
    const blank = claimMix(blankCase('x'));
    expect(blank.rules.filter((r) => !r.ok).map((r) => r.label)).toContain('10–12 claims');
  });

  it('a blank case is schema-valid, and ids and memo markers are tracked', () => {
    expect(CaseSchema.safeParse(blankCase('x')).success).toBe(true);
    expect(nextId('E', ['E1', 'E3'])).toBe('E4');
    expect(nextId('C', [])).toBe('C1');
    expect(slugify('Koravali Weavers: the offer!')).toBe('koravali-weavers-the-offer');
    expect(uniqueId('a', ['a', 'a-2'])).toBe('a-3');
    expect(memoMarkers(SAMPLE_CASE)).toEqual({ unknown: [], unmarked: [] });
    expect(memoMarkers({ ...SAMPLE_CASE, memo_md: 'x [C99]' }).unknown).toEqual(['C99']);
  });
});

describe('Dashboard data and CSV export (brief §7.5)', () => {
  it('the seeded class summary uses unadjusted rubric inputs', () => {
    const s = summarise(SAMPLE_CASE, simulatedRows(SAMPLE_CASE))!;
    expect(s.n).toBe(40);
    expect(Math.round(s.total!.mean * 10) / 10).toBe(57.1);
    expect(pct(s.meanAccuracy)).toBe(63);
    expect(pct(s.meanConfidence)).toBe(83);
    expect(s.discussFirst).toEqual(['C4', 'C6', 'C2']);
  });

  it('labels every simulated CSV row and escapes formula-like cells', () => {
    const rows = simulatedRows(SAMPLE_CASE).slice(0, 2);
    const a = attemptsCsv(SAMPLE_CASE, rows, 'simulated').trim().split('\r\n');
    expect(a).toHaveLength(3);
    expect(a.slice(1).every((l) => l.startsWith('SIMULATED — not student data,'))).toBe(true);
    const c = claimsCsv(SAMPLE_CASE, rows, 'simulated').trim().split('\r\n');
    expect(c).toHaveLength(1 + 2 * 10);
    expect(toCsv(['x'], [['=1+1'], ['a,"b"']])).toBe('x\r\n\'=1+1\r\n"a,""b"""\r\n');
  });
});
