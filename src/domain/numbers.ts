// Figure check for the Case Studio (brief §7.4): flags numbers in a claim that neither appear in the exhibits
// nor follow from one arithmetic step on two exhibit numbers. It is a heuristic, and the UI must say so:
// it cannot follow multi-step reasoning, and with many exhibit numbers a wrong figure can match by chance.

export type Figure = { raw: string; value: number; tolerance: number };

const UNIT: Record<string, number> = { lakh: 1e5, lakhs: 1e5, crore: 1e7, crores: 1e7 };

// Reads Indian-format numbers: "₹10,40,400", "₹15.3 lakh", "65%", "1,200", "2×".
export function extractFigures(text: string): Figure[] {
  const out: Figure[] = [];
  const re = /(\d[\d,]*(?:\.\d+)?)(?:\s*(lakhs?|crores?)\b)?/gi;
  for (const m of text.matchAll(re)) {
    const digits = m[1]!.replace(/,/g, '');
    if (digits === '') continue;
    const decimals = digits.includes('.') ? digits.split('.')[1]!.length : 0;
    const mult = m[2] ? UNIT[m[2].toLowerCase()]! : 1;
    out.push({ raw: m[0], value: Number(digits) * mult, tolerance: 0.5 * 10 ** -decimals * mult });
  }
  return out;
}

const isYear = (v: number) => Number.isInteger(v) && v >= 1900 && v <= 2100;

function derived(values: number[]): number[] {
  const base = [...new Set(values.filter((v) => !isYear(v) && v !== 0))];
  const out: number[] = [];
  for (const a of base) {
    for (const b of base) {
      out.push(a + b, a - b, a * b, a / b, (a / b) * 100, (a / b - 1) * 100);
    }
  }
  return out;
}

export type FigureCheck = { figure: Figure; status: 'found' | 'derived' | 'flagged' };

export function checkFigures(claim: string, exhibits: string[]): FigureCheck[] {
  const corpus = exhibits.flatMap((e) => extractFigures(e).map((f) => f.value));
  const present = new Set(corpus);
  let pool: number[] | null = null;
  return extractFigures(claim).map((figure) => {
    const near = (v: number) => Math.abs(v - figure.value) <= figure.tolerance + 1e-9;
    if (present.has(figure.value) || corpus.some(near)) return { figure, status: 'found' };
    pool ??= derived(corpus);
    return { figure, status: pool.some(near) ? 'derived' : 'flagged' };
  });
}
