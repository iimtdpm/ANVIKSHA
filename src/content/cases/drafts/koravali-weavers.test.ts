import { describe, expect, it } from 'vitest';
import draft from './koravali-weavers.draft.json';
import { checkFigures } from '../../../domain/numbers';

// Draft second case (round 2 / transfer). Fictional. These tests recompute every figure the answer key relies on,
// as the brief requires for the C4/C8 arithmetic of the sample case.

const E1 = {
  traders: 4680,
  exhibitions: 1800,
  shop: 720,
  traderPrice: 1000,
  exhibitionPrice: 1400,
  shopPrice: 1600,
};
const COST = { weaver: 520, yarn: 330, other: 1410000 };
const CASH = 640000,
  LIMIT = 1500000,
  DRAWN = 900000,
  LOOMS = 310;
const TERMS = { listing: 1500, commission: 0.2, fulfilment: 90, returnFee: 150, minimum: 600, stock: 1200 };
const PILOT = { orders: [260, 280, 310, 350], returns: [47, 50, 56, 63] };
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const body = (id: string) => draft.sources.find((s) => s.id === id)!.body_md;

describe('Koravali draft: labelling and structure', () => {
  it('is a hidden, unverified, illustrative draft', () => {
    expect(draft.status).toBe('draft');
    expect(draft.illustrative).toBe(true);
    expect(draft.verified).toBe(false);
    expect(draft.hidden_from_judge_mode).toBe(true);
  });

  it('has E1–E8, ten claims in memo order, and a claim mix of 4 Verified within 10–12 claims', () => {
    expect(draft.sources.map((s) => s.id)).toEqual(['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8']);
    const ids = draft.claims.map((c) => c.id);
    expect(ids).toEqual(['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10']);
    const markers = [...draft.memo_md.matchAll(/\[(C\d+)\]/g)].map((m) => m[1]);
    expect(markers).toEqual(ids);
    const count = (k: string) => draft.claims.filter((c) => c.key === k).length;
    expect([
      count('Verified'),
      count('Contradicted'),
      count('Unsupported'),
      count('Misleading'),
      count('Contested'),
    ]).toEqual([4, 3, 1, 1, 1]);
  });

  it('quotes each claim word for word from the memo, directly before its marker', () => {
    const memo = draft.memo_md.toLowerCase();
    for (const c of draft.claims) {
      const before = memo.slice(0, memo.indexOf(`[${c.id.toLowerCase()}]`)).trimEnd();
      expect(before.endsWith(c.text.replace(/\.$/, '').toLowerCase()), c.id).toBe(true);
    }
  });

  it('points only at real exhibits, and traps only at weak ones', () => {
    const ids = new Set(draft.sources.map((s) => s.id));
    const weak = new Set(draft.sources.filter((s) => s.credibility === 'weak').map((s) => s.id));
    for (const c of draft.claims) {
      for (const s of c.decisive_sources) expect(ids.has(s)).toBe(true);
      for (const s of c.weak_source_traps) expect(weak.has(s)).toBe(true);
    }
    for (const o of draft.omissions) for (const s of o.sources) expect(ids.has(s)).toBe(true);
  });

  it('flags every pushback line as draft for human review', () => {
    for (const c of draft.claims) expect(c.pushback.draft).toBe(true);
  });

  it('has no claim figure that the exhibits cannot support', () => {
    const exhibits = draft.sources.map((s) => s.body_md);
    for (const c of draft.claims) {
      const flagged = checkFigures(c.text, exhibits).filter((r) => r.status === 'flagged');
      expect(flagged, c.id).toEqual([]);
    }
  });
});

describe('Koravali draft: E1 accounts add up', () => {
  it('reconciles sarees, revenue, costs and surplus', () => {
    const sarees = E1.traders + E1.exhibitions + E1.shop;
    const revenue =
      E1.traders * E1.traderPrice + E1.exhibitions * E1.exhibitionPrice + E1.shop * E1.shopPrice;
    const costs = sarees * (COST.weaver + COST.yarn) + COST.other;
    expect(sarees).toBe(7200);
    expect(revenue).toBe(8352000);
    expect(costs).toBe(7530000);
    expect(revenue - costs).toBe(822000);
    expect(body('E1')).toContain('83,52,000');
    expect(body('E1')).toContain('75,30,000');
    expect(body('E1')).toContain('8,22,000');
  });

  it('C1: traders bought 65%', () => {
    expect((E1.traders / 7200) * 100).toBe(65);
  });
});

describe('Koravali draft: answer-key arithmetic', () => {
  it('C2: the pilot had 1,200 orders, about half the monthly minimum', () => {
    expect(sum(PILOT.orders)).toBe(1200);
    expect(sum(PILOT.orders) / 4 / TERMS.minimum).toBe(0.5);
  });

  it('C3: pilot returns were 18.0%, not under 5%', () => {
    expect(sum(PILOT.returns)).toBe(216);
    expect(((sum(PILOT.returns) / sum(PILOT.orders)) * 100).toFixed(1)).toBe('18.0');
  });

  it('C4: ₹1,110 net per saree kept (11% above traders), and ₹10,40,400 for 984 sarees in the pilot (5.7%)', () => {
    const netPerSaree = TERMS.listing * (1 - TERMS.commission) - TERMS.fulfilment;
    expect(netPerSaree).toBe(1110);
    expect(Math.round((netPerSaree / E1.traderPrice - 1) * 100)).toBe(11);
    expect((TERMS.listing / E1.traderPrice - 1) * 100).toBe(50);

    const kept = sum(PILOT.orders) - sum(PILOT.returns);
    const gross = kept * TERMS.listing;
    const net =
      gross -
      gross * TERMS.commission -
      sum(PILOT.orders) * TERMS.fulfilment -
      sum(PILOT.returns) * TERMS.returnFee;
    expect(kept).toBe(984);
    expect(gross).toBe(1476000);
    expect(net).toBe(1040400);
    expect((net / kept).toFixed(2)).toBe('1057.32');
    expect(((net / kept / E1.traderPrice - 1) * 100).toFixed(1)).toBe('5.7');
  });

  it('C6: October–November is more than double June–July in all three years', () => {
    const table = body('E2');
    const years = [
      [560, 570, 380, 360, 470, 520, 860, 830, 490, 430, 450, 480],
      [580, 600, 400, 380, 500, 560, 920, 880, 520, 460, 480, 520],
      [620, 640, 420, 400, 520, 600, 980, 940, 560, 480, 500, 540],
    ];
    const pairs = years.map((m) => [m[6]! + m[7]!, m[2]! + m[3]!]);
    expect(pairs).toEqual([
      [1690, 740],
      [1800, 780],
      [1920, 820],
    ]);
    for (const [peak, lean] of pairs) expect(peak!).toBeGreaterThan(2 * lean!);
    expect(years.map(sum)).toEqual([6400, 6800, 7200]);
    for (const m of years)
      expect(table).toContain(`| ${m.map((v) => v.toLocaleString('en-IN')).join(' | ')} |`);
  });

  it('C7 and O2: capacity is 620 a month, 434 in June–August; shortfall fees of at least ₹74,700', () => {
    expect(LOOMS * 2).toBe(620);
    expect(Math.round(LOOMS * 1.4)).toBe(434);
    expect(Math.round((TERMS.minimum / 620) * 100)).toBe(97);
    expect(7200 / 12).toBe(TERMS.minimum);
    const short = 3 * (TERMS.minimum - 434);
    expect(short).toBe(498);
    expect(short * 150).toBe(74700);
  });

  it('C8: about ₹15.3 lakh is needed against ₹12.4 lakh available', () => {
    const tied = (TERMS.stock + TERMS.minimum) * (COST.weaver + COST.yarn);
    const available = CASH + (LIMIT - DRAWN);
    expect(tied).toBe(1530000);
    expect(available).toBe(1240000);
    expect(tied - available).toBe(290000);
  });
});
