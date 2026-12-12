import type { Exhibit } from './case';

// Demo-Mode "Ask the evidence" (brief §7.2): deterministic BM25 over exhibit sentences and table rows.
// Every quote is an exact substring of its exhibit's markdown, so nothing is paraphrased or invented.

export type Quote = { exhibitId: string; text: string };
export type Answer = { found: true; quotes: Quote[] } | { found: false };

const STOP = new Set(
  'a an and are as at be by can do does for from has have how i in is it its of on or our the their this to was we what when where which who why will with would'.split(
    ' ',
  ),
);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[₹,]/g, '')
    .split(/[^\p{L}\p{N}.%]+/u)
    .map((t) => t.replace(/^\.+|\.+$/g, ''))
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

// Light suffix stripping so "processing" meets "process" and "returns" meets "return". Not a full stemmer.
function stem(t: string): string {
  if (/^\d/.test(t)) return t;
  if (t.length > 5 && t.endsWith('ing')) return t.slice(0, -3);
  if (t.length > 4 && t.endsWith('ed')) return t.slice(0, -2);
  if (t.length > 4 && t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
}

// Splits markdown into quotable units: table rows (cells kept as written) and prose sentences.
export function segments(md: string): string[] {
  const out: string[] = [];
  for (const rawLine of md.split('\n')) {
    const line = rawLine.trim();
    if (!line || /^\|?\s*-{3,}/.test(line)) continue;
    if (line.startsWith('|')) {
      const row = line.replace(/^\|\s*|\s*\|$/g, '').replace(/\*\*/g, '');
      if (!/^(month|channel|item|year)\b/i.test(row)) out.push(row);
      continue;
    }
    const clean = line
      .replace(/^([-*]|\d+\.|>)\s+/, '')
      .replace(/\*\*/g, '')
      .replace(/\\\*/g, '*');
    for (const s of clean.split(/(?<=[.!?])\s+(?=[A-Z₹"“(])/)) if (s.trim().length > 3) out.push(s.trim());
  }
  return out;
}

type Doc = { exhibitId: string; text: string; tokens: string[] };

export function buildIndex(exhibits: Exhibit[]) {
  const docs: Doc[] = exhibits.flatMap((e) =>
    segments(e.body_md).map((text) => ({ exhibitId: e.id, text, tokens: tokenize(text) })),
  );
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d.tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  const avgdl = docs.reduce((a, d) => a + d.tokens.length, 0) / Math.max(docs.length, 1);
  return { docs, df, avgdl, n: docs.length };
}

export type EvidenceIndex = ReturnType<typeof buildIndex>;

export const RELEVANCE_THRESHOLD = 3;

export function askEvidence(index: EvidenceIndex, question: string, k1 = 1.2, b = 0.75): Answer {
  const q = [...new Set(tokenize(question))];
  if (q.length === 0) return { found: false };
  const scored = index.docs
    .map((d) => {
      let score = 0;
      for (const t of q) {
        const tf = d.tokens.filter((x) => x === t).length;
        if (!tf) continue;
        const df = index.df.get(t) ?? 0;
        const idf = Math.log(1 + (index.n - df + 0.5) / (df + 0.5));
        score += (idf * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.tokens.length) / index.avgdl));
      }
      return { d, score };
    })
    .filter((x) => x.score >= RELEVANCE_THRESHOLD)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, 3);
  if (scored.length === 0) return { found: false };
  return { found: true, quotes: scored.map(({ d }) => ({ exhibitId: d.exhibitId, text: d.text })) };
}
