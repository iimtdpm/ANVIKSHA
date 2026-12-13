import { describe, expect, it } from 'vitest';
import sahyadri from './sahyadri-valley-fpo.json';
import { CaseSchema } from '../../domain/case';
import { extractFigures } from '../../domain/numbers';

const kase = CaseSchema.parse(sahyadri);
const ex = (id: string) => kase.sources.find((s) => s.id === id)!.body_md;
const claim = (id: string) => kase.claims.find((c) => c.id === id)!;
// Read a figure from an exhibit by the text around it, so the test fails if the exhibit changes.
const fig = (id: string, re: RegExp) => {
  const m = ex(id).match(re);
  if (!m) throw new Error(`${re} not found in ${id}`);
  return Number(m[1]!.replace(/,/g, ''));
};

describe('sample case: structure (dossier §11)', () => {
  it('parses against the case schema', () => {
    expect(kase.claims).toHaveLength(10);
    expect(kase.sources.map((s) => s.id)).toEqual(['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8']);
  });
  it('has the dossier mix: 5 Verified, 2 Contradicted, 1 Unsupported, 1 Misleading, 1 Contested', () => {
    const mix = kase.claims.reduce<Record<string, number>>(
      (m, c) => ({ ...m, [c.key]: (m[c.key] ?? 0) + 1 }),
      {},
    );
    expect(mix).toEqual({ Verified: 5, Contradicted: 2, Unsupported: 1, Misleading: 1, Contested: 1 });
  });
  it('marks every claim in the memo exactly once', () => {
    for (const c of kase.claims) expect(kase.memo_md.split(`[${c.id}]`)).toHaveLength(2);
  });
  it('is labelled honestly: illustrative, unverified, no approvals', () => {
    expect(kase.illustrative).toBe(true);
    expect(kase.verified).toBe(false);
    expect(kase.claims.every((c) => c.approved_by === null)).toBe(true);
    expect(kase.notice_md).toMatch(/Illustrative, not data/);
  });
  it('keeps the dossier pushback lines for C4 and C6 and flags every other line as draft', () => {
    expect(claim('C4').pushback.defend_flawed).toBe(
      "A ₹2 premium on ₹20 is a 10% price gain. Isn't that obviously better for farmers?",
    );
    expect(claim('C6').pushback.defend_sound).toBe(
      'The data clearly shows the seasonal fall. Why would you doubt a pattern that repeats three years running?',
    );
    for (const c of kase.claims.filter((x) => x.id !== 'C4' && x.id !== 'C6'))
      expect(c.pushback.draft).toBe(true);
    for (const c of kase.claims)
      expect(c.key === 'Verified' ? c.pushback.defend_sound : c.pushback.defend_flawed).toBeTruthy();
  });
  it('pushback lines introduce no figures that are not in the exhibits', () => {
    const exhibitNumbers = new Set(
      kase.sources.flatMap((s) => extractFigures(s.body_md).map((n) => n.value)),
    );
    for (const c of kase.claims) {
      const line = c.pushback.defend_flawed ?? c.pushback.defend_sound ?? '';
      for (const n of extractFigures(line)) {
        // "10%" in the dossier's own C4 line is 2 ÷ 20, one step from exhibit figures; everything else must appear.
        if (c.id === 'C4' && n.value === 10) continue;
        expect(exhibitNumbers.has(n.value), `${c.id}: ${n.raw}`).toBe(true);
      }
    }
  });
});

describe('C4 and C8 arithmetic (brief §9.2), recomputed from the exhibits', () => {
  const mandi = fig('E1', /average realisation ₹(\d+)\/kg/);
  const sellingCost = fig('E1', /Selling costs \(transport and handling\) average ₹([\d.]+)\/kg/);
  const premium = fig('E3', /modal price \+ ₹([\d.]+)\/kg/);
  const commission = fig('E3', /Commission:\*\* (\d+)% of invoice/) / 100;
  const transport = fig('E3', /at its own cost \(estimated ₹([\d.]+)\/kg\)/);
  const packing = fig('E3', /grading and packing \(estimated ₹([\d.]+)\/kg\)/);
  const minTonnes = fig('E3', /at least (\d+) tonnes a month/);
  const paymentDays = fig('E3', /Payment:\*\* (\d+) days/);

  it('C4: ₹18.18/kg net from Platform Q against ₹19.20/kg at the mandi', () => {
    const platformNet = (mandi + premium) * (1 - commission) - transport - packing;
    const mandiNet = mandi - sellingCost;
    expect(platformNet.toFixed(2)).toBe('18.18');
    expect(mandiNet.toFixed(2)).toBe('19.20');
    expect((mandiNet - platformNet).toFixed(2)).toBe('1.02');
    expect(Math.round(((mandiNet - platformNet) * minTonnes * 1000) / 1000) * 1000).toBe(61000);
    expect(claim('C4').explanation).toContain('₹18.18/kg');
    expect(claim('C4').explanation).toContain('₹19.20');
  });

  it('C7 asks about the same exclusive arrangement in both groups', () => {
    expect(ex('E5')).toContain('two years of online exclusivity');
    expect(ex('E6')).toContain('oppose');
  });
  it('C8: first delivery leaves a day-seven gap before settlement', () => {
    const kg = fig('E4', /deliver (\d+) tonnes/) * 1000;
    const perKg = fig('E4', /growers ₹(\d+)/);
    const funds =
      fig('E4', /Cash and bank: ₹([\d.]+)/) +
      fig('E4', /Cash-credit limit ₹([\d.]+)/) -
      fig('E4', /of which ₹([\d.]+)/);
    expect(paymentDays).toBeGreaterThan(7);
    expect(kg).toBe(minTonnes * 1000);
    expect(kg * (perKg + transport + packing) - funds * 1e5).toBe(140000);
    expect(claim('C8').explanation).toContain('₹1.40 lakh');
  });
  it('C6: February–March prices are below November–December in all three seasons of E2', () => {
    const rows = ex('E2')
      .split('\n')
      .filter((l) => /^\| 20/.test(l))
      .map((l) =>
        l
          .split('|')
          .slice(2, 7)
          .map((x) => Number(x.trim().replace(/,/g, ''))),
      );
    expect(rows).toHaveLength(3);
    for (const [nov, dec, , feb, mar] of rows)
      expect(Math.max(feb!, mar!)).toBeLessThan(Math.min(nov!, dec!));
  });
});
