import { describe, expect, it } from 'vitest';
import sample from '../content/cases/sahyadri-valley-fpo.json';
import draft from '../content/cases/drafts/koravali-weavers.draft.json';
import { CaseSchema } from './case';
import { askEvidence, buildIndex, segments, type EvidenceIndex } from './retrieval';

// The labelled set the Demo Mode threshold and context weight were tuned on (BUILD_LOG.md, 2026-12-12). Each answerable
// question names the exhibit a student needs; each unanswerable one has no answer in that case's exhibits.
const sahyadri = CaseSchema.parse(sample);
const koravali = CaseSchema.parse(draft);

const ANSWERABLE: [typeof sahyadri, [string, string][]][] = [
  [
    sahyadri,
    [
      ['When does Platform Q pay?', 'E3'],
      ['How many days does Platform Q take to pay?', 'E3'],
      ['payment terms', 'E3'],
      ['How fast are members paid?', 'E4'],
      ['What is the penalty for leaving the contract?', 'E3'],
      ['What is the penalty for exiting?', 'E3'],
      ['How much above the mandi price does Platform Q pay?', 'E3'],
      ['What commission does Platform Q charge?', 'E3'],
      ['What is the minimum volume?', 'E3'],
      ['Is the deal exclusive?', 'E3'],
      ['How much cash does the FPO have?', 'E4'],
      ['Can Platform Q reject a lot?', 'E3'],
      ['How much does logistics cost?', 'E3'],
      ['How many members does the FPO have?', 'E1'],
      ['What did the survey ask?', 'E5'],
      ['Is FastPay in the term sheet?', 'E8'],
      ['How much onion was sold?', 'E1'],
      ['How quickly do mandi buyers pay?', 'E1'],
      ['What share of members support selling online?', 'E5'],
      ['How much is the cash-credit limit?', 'E4'],
      ['What does the WhatsApp message say?', 'E7'],
      ['What does the press release claim?', 'E8'],
      ['What do the largest growers think of the deal?', 'E6'],
      ['Who bears the grading and packing cost?', 'E3'],
    ],
  ],
  [
    koravali,
    [
      ['What was the return rate in the pilot?', 'E5'],
      ['Who can end the agreement?', 'E3'],
      ['How much do local traders pay?', 'E1'],
      ['How long does the bank take to process a higher limit?', 'E7'],
      ['What commission does Marketplace M charge?', 'E3'],
      ['When does Marketplace M pay the seller?', 'E3'],
      ['How many active looms are there?', 'E1'],
      ['What is the minimum supply?', 'E3'],
      ['Does price parity apply to my shop?', 'E4'],
      ['What was the net paid in the pilot?', 'E5'],
      ['Has anyone checked the WhatsApp claim?', 'E6'],
      ['How much cash does the company have?', 'E1'],
    ],
  ],
];
const OFF_TOPIC = [
  'Who won the cricket world cup?',
  'What is the weather in Pune today?',
  'What is the weather in Mumbai tomorrow?',
  'Who is the prime minister?',
  'Tell me a joke',
  '???',
  'hello',
  'What is the capital of France?',
  'What is the interest rate on a home loan?',
  'What is the GDP of India?',
  'How do I bake bread?',
];
const UNANSWERABLE: [typeof sahyadri, string[]][] = [
  [sahyadri, [...OFF_TOPIC, 'Who is the CEO of Platform Q?']],
  [koravali, [...OFF_TOPIC, 'Who founded Marketplace M?']],
];

const indexes = new Map<typeof sahyadri, EvidenceIndex>([
  [sahyadri, buildIndex(sahyadri.sources)],
  [koravali, buildIndex(koravali.sources)],
]);
const ask = (kase: typeof sahyadri, q: string) => askEvidence(indexes.get(kase)!, q);

describe('Ask the evidence: labelled question set', () => {
  it('quotes the decisive term-sheet clause for C2, however the student words it', () => {
    for (const q of [
      'When does Platform Q pay?',
      'How many days until Platform Q pays?',
      'How many days does Platform Q take to pay?',
    ]) {
      const a = ask(sahyadri, q);
      expect(a.found && a.quotes[0], q).toEqual({ exhibitId: 'E3', text: 'Payment: 45 days from delivery.' });
    }
  });

  it('finds the needed exhibit for at least 35 of 36 answerable questions', () => {
    const missed = ANSWERABLE.flatMap(([kase, qs]) =>
      qs.filter(([q, id]) => {
        const a = ask(kase, q);
        return !a.found || !a.quotes.some((x) => x.exhibitId === id);
      }),
    ).map(([q]) => q);
    expect(missed.length, missed.join(' / ')).toBeLessThanOrEqual(1);
  });

  it('says "Not in the evidence." for at least 21 of 24 unanswerable questions, and always for these', () => {
    const answered = UNANSWERABLE.flatMap(([kase, qs]) => qs.filter((q) => ask(kase, q).found));
    expect(answered.length, answered.join(' / ')).toBeLessThanOrEqual(3);
    for (const q of ['Who won the cricket world cup?', 'Tell me a joke', '???', 'Who is the CEO of Platform Q?'])
      expect(ask(sahyadri, q).found, q).toBe(false);
  });

  it('only ever returns sentences that exist word for word in the cited exhibit', () => {
    for (const [kase, qs] of ANSWERABLE)
      for (const [q] of qs) {
        const a = ask(kase, q);
        if (!a.found) continue;
        for (const quote of a.quotes)
          expect(segments(kase.sources.find((s) => s.id === quote.exhibitId)!.body_md)).toContain(quote.text);
      }
  });
});

describe('quoted segments are plain text', () => {
  const seg = (kase: typeof sahyadri, id: string) => segments(kase.sources.find((s) => s.id === id)!.body_md);
  it('drops paired emphasis but keeps footnote and escaped asterisks', () => {
    expect(seg(sahyadri, 'E3')).toContain('Purchase: Platform Q buys up to 80 tonnes a month, subject to demand.');
    expect(seg(sahyadri, 'E5')[0]).toMatch(/^"Would you support selling to an online platform/);
    expect(seg(koravali, 'E4')).toContain('Sellers grow 3× in their first year.*');
    expect(seg(koravali, 'E4')).toContain('* Based on our 50 fastest-growing sellers in 2025.');
    expect(seg(koravali, 'E4')).toContain('** Across all product categories.');
    // No emphasis markup survives anywhere else (footnote lines, which start with an escaped asterisk, aside).
    for (const kase of [sahyadri, koravali])
      for (const s of kase.sources)
        for (const part of segments(s.body_md).filter((p) => !p.startsWith('*')))
          expect(part, s.id).not.toMatch(/\*\*|\*[^\s*][^*]*\*/);
  });
});
