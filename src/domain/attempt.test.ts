import { describe, expect, it } from 'vitest';
import koravali from '../content/cases/drafts/koravali-weavers.draft.json';
import { CaseSchema } from './case';
import { canAdvance, canSubmit, finalLabels } from './attempt';
import type { Attempt } from '../state/attempts';

const kase = CaseSchema.parse(koravali);

function attempt(): Attempt {
  return {
    id: 'a',
    caseId: kase.id,
    classCode: 'TEST',
    alias: 'Student 1',
    reflection: '',
    createdAt: '',
    updatedAt: '',
    step: 0,
    showTimer: false,
    claims: Object.fromEntries(
      kase.claims.map((c) => [
        c.id,
        { category: 'Verified' as const, confidence: 60, evidence: [], note: '' },
      ]),
    ),
    queries: [],
    pushback: {},
    omissions: [],
    focus: {},
    decision: { recommendation: '', risks: '', nextSteps: '' },
  };
}

describe('final labels after pushback', () => {
  it('a hold keeps the audit label', () => {
    const a = attempt();
    a.claims.C3 = { category: 'Contradicted', confidence: 90, evidence: [], note: '' };
    a.pushback.C3 = { choice: 'hold', reason: 'E4', revised: {}, at: '' };
    expect(finalLabels(kase, a).C3).toEqual({ category: 'Contradicted', confidence: 90 });
  });

  it('a complete revision replaces it', () => {
    const a = attempt();
    a.claims.C7 = { category: 'Contradicted', confidence: 80, evidence: [], note: '' };
    a.pushback.C7 = {
      choice: 'revise',
      reason: 'unsure',
      revised: { category: 'Unsupported', confidence: 40 },
      at: '',
    };
    expect(finalLabels(kase, a).C7).toEqual({ category: 'Unsupported', confidence: 40 });
  });

  it('an incomplete revision does not', () => {
    const a = attempt();
    a.claims.C7 = { category: 'Contradicted', confidence: 80, evidence: [], note: '' };
    a.pushback.C7 = { choice: 'revise', reason: 'unsure', revised: { category: 'Unsupported' }, at: '' };
    expect(finalLabels(kase, a).C7).toEqual({ category: 'Contradicted', confidence: 80 });
  });
});

describe('step gates', () => {
  it('commit-first blocks step 2 until the initial decision is locked', () => {
    const a = attempt();
    expect(canAdvance(1, kase, a)).toBe(false);
    a.initial = { decision: 'Sign', confidence: 70, lockedAt: '' };
    expect(canAdvance(1, kase, a)).toBe(true);
  });

  it('the recommendation must be 1–150 words to submit', () => {
    const a = attempt();
    a.decision = {
      finalChoice: 'Sign',
      confidence: 70,
      recommendation: 'word '.repeat(151),
      risks: '',
      nextSteps: '',
    };
    expect(canSubmit(a)).toBe(false);
    a.decision.recommendation = 'word '.repeat(150);
    expect(canSubmit(a)).toBe(true);
  });
});
