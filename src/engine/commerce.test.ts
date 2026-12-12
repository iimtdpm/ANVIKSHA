import { expect, it } from 'vitest';
import { model, score, claims } from './commerce';
it('rounds up break-even and handles non-positive margins', () => {
  expect(model([])).toEqual({ margin: 18, result: -280000, threshold: 55556 });
  expect(model([77, 77]).threshold).toBeNull();
  expect(model([95, 77, 55555]).result).toBe(-10);
});
it('scores certainty against actual outcomes', () => {
  expect(score(claims.map(([, k, r]) => [k, r, 100]))).toEqual({ accuracy: 25, confidence: 15, matched: 10 });
  expect(score(claims.map(([, k, r]) => [(k + 1) % 5, r, 100])).confidence).toBe(0);
});
