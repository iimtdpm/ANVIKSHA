import { describe, expect, it } from 'vitest';
import { checkFigures, extractFigures } from './numbers';

describe('extractFigures', () => {
  it('reads Indian digit grouping, lakh units, percentages and decimals', () => {
    const f = extractFigures('₹10,40,400 and ₹15.3 lakh, 65% of 1,200, 18.0%');
    expect(f.map((x) => x.value)).toEqual([1040400, 1530000, 65, 1200, 18]);
    expect(f[1]!.tolerance).toBe(5000); // 15.3 lakh is stated to 0.1 lakh
    expect(f[4]!.tolerance).toBeCloseTo(0.05);
  });
});

describe('checkFigures', () => {
  const exhibits = ['Traders paid ₹1,000. Listing price ₹1,500. Sold 7,200, of which 4,680 to traders.'];

  it('accepts figures found in the exhibits or one arithmetic step away', () => {
    const r = checkFigures('₹1,500 is 50% more than ₹1,000; traders took 65%.', exhibits);
    expect(r.map((x) => x.status)).toEqual(['found', 'derived', 'found', 'derived']);
  });

  it('flags a figure that cannot be found or derived', () => {
    const r = checkFigures('Net price is ₹1,337.', exhibits);
    expect(r).toHaveLength(1);
    expect(r[0]!.status).toBe('flagged');
  });
});
