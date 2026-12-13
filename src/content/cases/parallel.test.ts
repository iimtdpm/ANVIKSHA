import { test, expect } from 'vitest';
import { CaseSchema } from '../../domain/case';
import { validateKey, scoreAttempt } from '../../engine/kasauti-scoring';
import raw from './tiruppur.json';
test('Tiruppur is structurally ready but awaits human review', () => {
  const k = CaseSchema.parse(raw);
  const check = validateKey(k);
  expect(check.errors.map((e) => e.code)).toEqual(Array(10).fill('not-approved'));
  expect((420 - 265 - 90 - 35 - 35) * 10000).toBe(-50000);
  expect((390 + 35) * 10000 - (12 + 8) * 100000).toBe(2250000);
  const claims = Object.fromEntries(
    k.claims.map((c) => [c.id, { label: c.key, confidence: 1, cited: c.decisive_sources }]),
  );
  expect(scoreAttempt(k, { claims }).automatic.total).toBeCloseTo(55);
});
