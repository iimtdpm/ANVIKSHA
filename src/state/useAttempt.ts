import { useEffect, useMemo } from 'react';
import { buildDemoAttempt, DEMO_ATTEMPT_ID } from '../content/demo-attempt';
import { useAttempts, type Attempt } from './attempts';

/**
 * Read one attempt by id. The judge demo attempt is seeded on first use, so a judge can open its report or review
 * from a link without visiting any other page first.
 */
export function useAttempt(id: string | undefined): Attempt | undefined {
  const stored = useAttempts((s) => (id ? s.attempts[id] : undefined));
  const seed = useAttempts((s) => s.seed);
  const fallback = useMemo(() => (id === DEMO_ATTEMPT_ID ? buildDemoAttempt() : undefined), [id]);
  useEffect(() => {
    if (!stored && fallback) seed([fallback]);
  }, [stored, fallback, seed]);
  return stored ?? fallback;
}
