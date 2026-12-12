import { beforeEach, describe, expect, it } from 'vitest';
import { useAttempts } from './attempts';

describe('attempt store', () => {
  beforeEach(() => {
    localStorage.clear();
    useAttempts.setState({ attempts: {}, current: {} });
  });

  it('resumes the current attempt instead of creating another', () => {
    const a = useAttempts.getState().start('case-x');
    const b = useAttempts.getState().start('case-x');
    expect(b).toBe(a);
    expect(Object.keys(useAttempts.getState().attempts)).toHaveLength(1);
  });

  it('keeps a submitted attempt visible and frozen except for view state', () => {
    const { start, update } = useAttempts.getState();
    const id = start('case-x');
    update(id, (a) => {
      a.decision.recommendation = 'Go';
      a.submittedAt = '2026-12-12T10:00:00.000Z';
    });
    expect(useAttempts.getState().start('case-x')).toBe(id);
    update(id, (a) => {
      a.decision.recommendation = 'Changed after submit';
      a.step = 2;
    });
    const after = useAttempts.getState().attempts[id]!;
    expect(after.decision.recommendation).toBe('Go');
    expect(after.step).toBe(2);
  });

  it('starts a new attempt without deleting the submitted one', () => {
    const { start, update, startNew, discard } = useAttempts.getState();
    const first = start('case-x');
    update(first, (a) => {
      a.submittedAt = '2026-12-12T10:00:00.000Z';
    });
    discard('case-x');
    expect(useAttempts.getState().attempts[first]).toBeDefined();
    const second = startNew('case-x');
    expect(second).not.toBe(first);
    expect(useAttempts.getState().current['case-x']).toBe(second);
    expect(useAttempts.getState().attempts[first]?.submittedAt).toBeDefined();
  });
});
