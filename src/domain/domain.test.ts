import { describe, expect, it } from 'vitest';
import draft from '../content/cases/drafts/koravali-weavers.draft.json';
import { CaseSchema } from './case';
import { askEvidence, buildIndex, segments } from './retrieval';
import { selectPushback, type ClaimLabel } from './pushback';

const kase = CaseSchema.parse(draft);

describe('case schema', () => {
  it('accepts the draft second case', () => {
    expect(kase.claims).toHaveLength(10);
  });
  it('rejects a claim with an unknown category', () => {
    const bad = structuredClone(draft) as { claims: { key: string }[] };
    bad.claims[0]!.key = 'Probably';
    expect(CaseSchema.safeParse(bad).success).toBe(false);
  });
});

describe('Ask the evidence (Demo Mode retrieval)', () => {
  const index = buildIndex(kase.sources);

  it('returns verbatim quotes that exist in the cited exhibit', () => {
    for (const q of [
      'What was the return rate in the pilot?',
      'Who can end the agreement?',
      'How much do local traders pay?',
    ]) {
      const a = askEvidence(index, q);
      expect(a.found, q).toBe(true);
      if (!a.found) continue;
      expect(a.quotes.length).toBeLessThanOrEqual(3);
      for (const quote of a.quotes) {
        const ex = kase.sources.find((s) => s.id === quote.exhibitId)!;
        expect(segments(ex.body_md)).toContain(quote.text);
      }
    }
  });

  it('finds the right exhibit first', () => {
    const first = (q: string) => {
      const a = askEvidence(index, q);
      return a.found ? a.quotes[0] : undefined;
    };
    expect(first('What was the return rate in the pilot?')?.text).toBe('Return rate: 18.0% of orders.');
    expect(first('Who can end the agreement and on what notice?')?.exhibitId).toBe('E3');
    expect(first('How long does the bank take to process a higher limit?')?.exhibitId).toBe('E7');
  });

  it('answers "Not in the evidence" when nothing relevant is found', () => {
    expect(askEvidence(index, 'What is the weather in Mumbai tomorrow?').found).toBe(false);
    expect(askEvidence(index, 'Who is the prime minister?').found).toBe(false);
    expect(askEvidence(index, '???').found).toBe(false);
  });
});

describe('pushback selection', () => {
  const L = (category: ClaimLabel['category'], confidence: number): ClaimLabel => ({ category, confidence });

  it('picks rejected flawed claims by confidence, then rejected sound claims, at most three', () => {
    const labels = {
      C1: L('Contradicted', 90), // sound claim rejected
      C3: L('Contradicted', 70), // flawed, rejected
      C4: L('Verified', 100), // flawed, accepted: no pushback
      C7: L('Contradicted', 90), // flawed, rejected
      C8: L('Misleading', 60), // flawed, rejected
    };
    expect(selectPushback(kase, labels).map((p) => [p.claimId, p.defends])).toEqual([
      ['C7', 'flawed'],
      ['C3', 'flawed'],
      ['C8', 'flawed'],
    ]);
  });

  it('falls back to sound claims the student rejected', () => {
    const labels = { C1: L('Unsupported', 50), C3: L('Contradicted', 80), C6: L('Contested', 70) };
    expect(selectPushback(kase, labels).map((p) => p.claimId)).toEqual(['C3', 'C6', 'C1']);
  });

  it('returns nothing when the student accepted everything', () => {
    const labels = Object.fromEntries(kase.claims.map((c) => [c.id, L('Verified', 80)]));
    expect(selectPushback(kase, labels)).toEqual([]);
  });
});
