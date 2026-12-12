import { describe, expect, it } from 'vitest';
import { cellColour, possible } from './scale';

const parse = (rgb: string) => rgb.match(/\d+/g)!.map(Number);
const lum = (rgb: number[]) => {
  const c = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

describe('heatmap scale', () => {
  it('keeps every cell figure at 4.5:1 or better, and never gets lighter as the share grows', () => {
    let prev = Infinity;
    for (let i = 0; i <= 100; i += 1) {
      const { background, color } = cellColour(i / 100);
      const bg = lum(parse(background));
      const fg = color === '#ffffff' ? 1 : lum([27, 31, 59]);
      expect(contrast(bg, fg), `rate ${i}%`).toBeGreaterThanOrEqual(4.5);
      expect(bg).toBeLessThanOrEqual(prev + 1e-12);
      prev = bg;
    }
  });

  it('marks outcomes the key rules out', () => {
    expect(possible('Verified', 'overTrust')).toBe(false);
    expect(possible('Verified', 'nearMiss')).toBe(false);
    expect(possible('Misleading', 'underTrust')).toBe(false);
    expect(possible('Misleading', 'nearMiss')).toBe(true);
  });
});
