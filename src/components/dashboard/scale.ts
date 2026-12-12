export type OutcomeKey = 'correct' | 'nearMiss' | 'overTrust' | 'underTrust';
export const OUTCOMES: { key: OutcomeKey; label: string }[] = [
  { key: 'correct', label: 'Correct' },
  { key: 'nearMiss', label: 'Near miss' },
  { key: 'overTrust', label: 'Over-trust' },
  { key: 'underTrust', label: 'Under-trust' },
];

/** Which outcomes a key allows: a sound claim cannot be over-trusted or nearly missed; a flawed one cannot be under-trusted. */
export const possible = (key: string, o: OutcomeKey) =>
  key === 'Verified' ? o === 'correct' || o === 'underTrust' : o !== 'underTrust';

// Sequential, single hue (dataviz): paper → ink, by share of students. Text flips to light where the cell is dark.
const PAPER = [255, 255, 255];
const INK = [27, 31, 59];
const lum = (rgb: number[]) => {
  const c = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const mix = (t: number) => PAPER.map((p, i) => Math.round(p + (INK[i]! - p) * t));
// The lightest step of the ramp on which white text reaches 4.6:1.
const WHITE_FROM = (() => {
  let t = 0;
  while (contrast(lum(mix(t)), 1) < 4.6) t += 0.001;
  return t;
})();

export function cellColour(rate: number) {
  const t = 0.04 + 0.86 * rate;
  const rgb = mix(t);
  if (contrast(lum(rgb), lum(INK)) >= 4.6) return { background: `rgb(${rgb.join(' ')})`, color: '#1b1f3b' };
  // Mid-ramp greys pass 4.5:1 with neither dark nor white text. Such a cell takes the first step where white text
  // passes (WCAG 1.4.3), so every figure stays readable and the ramp still never gets lighter as the share grows.
  return { background: `rgb(${mix(Math.max(t, WHITE_FROM)).join(' ')})`, color: '#ffffff' };
}
