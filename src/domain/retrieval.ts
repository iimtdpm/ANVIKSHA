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

// Light suffix stripping so "processing" meets "process", "pays" and "payment" meet "pay", and "leaving"
// meets "leave". Rules run in order on every token of the question and the exhibits alike, so both sides
// reduce to the same form. Not a full stemmer.
const IRREGULAR: Record<string, string> = { paid: 'pay', sold: 'sell' };

function stem(token: string): string {
  if (/^\d/.test(token)) return token;
  let t = IRREGULAR[token] ?? token;
  if (t.length > 3 && t.endsWith('s') && !/(ss|us|is)$/.test(t)) t = t.slice(0, -1);
  if (t.length > 5 && t.endsWith('ing')) t = t.slice(0, -3);
  else if (t.length > 4 && t.endsWith('ed')) t = t.slice(0, -2);
  else if (t.length > 6 && t.endsWith('ment')) t = t.slice(0, -4);
  else if (t.length > 6 && t.endsWith('ity')) t = t.slice(0, -3);
  if (t.length > 3 && t.endsWith('e')) t = t.slice(0, -1);
  return t;
}

// Markdown emphasis is dropped so students see plain words: **bold** and paired *italics*. A lone asterisk (a footnote
// marker such as "first year.*") and an escaped \* stay as a literal asterisk.
function plain(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/(^|[^\\\w*])\*(?=[^\s*])([^*\n]*?[^\s\\*])\*(?![\w*])/g, '$1$2')
    .replace(/\\\*/g, '*');
}

// Splits markdown into quotable units: table rows (cells kept as written) and prose sentences.
export function segments(md: string): string[] {
  const out: string[] = [];
  for (const rawLine of md.split('\n')) {
    const line = rawLine.trim();
    if (!line || /^\|?\s*-{3,}/.test(line)) continue;
    if (line.startsWith('|')) {
      const row = plain(line.replace(/^\|\s*|\s*\|$/g, ''));
      if (!/^(month|channel|item|year)\b/i.test(row)) out.push(row);
      continue;
    }
    const clean = plain(line.replace(/^([-*]|\d+\.|>)\s+/, ''));
    for (const s of clean.split(/(?<=[.!?])\s+(?=[A-Z₹"“(])/)) if (s.trim().length > 3) out.push(s.trim());
  }
  return out;
}

// Each sentence is scored with BM25 on its own words, plus partial credit (CONTEXT_WEIGHT × idf) for question words
// that appear elsewhere in the same exhibit or in its title. Without that credit "When does Platform Q pay?" misses
// "Payment: 45 days from delivery." because the clause itself never names Platform Q; the term sheet's title does.
// A sentence qualifies only if it matches at least one question word itself, or its exhibit's title does.
type Doc = { exhibitId: string; text: string; tokens: string[]; context: Set<string>; title: Set<string> };

export function buildIndex(exhibits: Exhibit[]) {
  const docs: Doc[] = exhibits.flatMap((e) => {
    const parts = segments(e.body_md);
    const title = new Set(tokenize(e.title));
    const context = new Set([...title, ...parts.flatMap(tokenize)]);
    return parts.map((text) => ({ exhibitId: e.id, text, tokens: tokenize(text), context, title }));
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d.tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  const avgdl = docs.reduce((a, d) => a + d.tokens.length, 0) / Math.max(docs.length, 1);
  return { docs, df, avgdl, n: docs.length };
}

export type EvidenceIndex = ReturnType<typeof buildIndex>;

// Tuned on a labelled set of 36 answerable and 24 unanswerable questions over both bundled cases (BUILD_LOG.md,
// 2026-12-12). A lower bar trades a few visibly off-topic quotes for fewer false "Not in the evidence." answers.
export const RELEVANCE_THRESHOLD = 2.5;
const CONTEXT_WEIGHT = 0.5;

export function askEvidence(index: EvidenceIndex, question: string, k1 = 1.2, b = 0.75): Answer {
  const q = [...new Set(tokenize(question))];
  if (q.length === 0) return { found: false };
  const scored = index.docs
    .map((d) => {
      let score = 0;
      let own = 0;
      let inTitle = 0;
      for (const t of q) {
        const tf = d.tokens.filter((x) => x === t).length;
        const inContext = d.context.has(t);
        if (!tf && !inContext) continue;
        const df = index.df.get(t) ?? 0;
        const idf = Math.log(1 + (index.n - df + 0.5) / (df + 0.5));
        if (tf) {
          own++;
          score += (idf * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.tokens.length) / index.avgdl));
        } else {
          score += CONTEXT_WEIGHT * idf;
          if (d.title.has(t)) inTitle++;
        }
      }
      return { d, score: own > 0 || inTitle > 0 ? score : 0 };
    })
    .filter((x) => x.score >= RELEVANCE_THRESHOLD)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, 3);
  if (scored.length === 0) return { found: false };
  return { found: true, quotes: scored.map(({ d }) => ({ exhibitId: d.exhibitId, text: d.text })) };
}
