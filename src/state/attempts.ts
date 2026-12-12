import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_NAMESPACE } from '../lib/config';
import type { CategoryId } from '../domain/case';
import type { Answer } from '../domain/retrieval';
import type { PushbackItem } from '../domain/pushback';

export type ClaimWork = { category?: CategoryId; confidence?: number; evidence: string[]; note: string };
// The pre-pushback label stays in `claims`; a revision is stored here, so both states are kept (brief §7.2).
export type PushbackResponse = {
  choice?: 'hold' | 'revise';
  reason: string;
  revised: { category?: CategoryId; confidence?: number };
  at: string;
};
export type FocusWork = { assumption: string; argument: string; counterargument: string; limitation: string };

export type Attempt = {
  id: string;
  caseId: string;
  createdAt: string;
  updatedAt: string;
  step: number;
  showTimer: boolean;
  initial?: { decision: string; confidence: number; lockedAt: string };
  claims: Record<string, ClaimWork>;
  queries: { question: string; answer: Answer; at: string }[];
  pushbackItems?: PushbackItem[];
  pushback: Record<string, PushbackResponse>;
  omissions: string[];
  focus: Record<string, FocusWork>;
  decision: {
    finalChoice?: string;
    recommendation: string;
    risks: string;
    nextSteps: string;
    confidence?: number;
  };
  submittedAt?: string;
};

export const MAX_QUERIES = 5;
export const MAX_OMISSIONS = 5;
export const emptyClaim = (): ClaimWork => ({ evidence: [], note: '' });
export const emptyFocus = (): FocusWork => ({
  assumption: '',
  argument: '',
  counterargument: '',
  limitation: '',
});

type Store = {
  attempts: Record<string, Attempt>;
  current: Record<string, string>; // caseId → the attempt shown for that case (in progress or submitted)
  /** Resume the case's current attempt, or create one if there is none. */
  start: (caseId: string) => string;
  /** Begin a fresh attempt. Earlier attempts, submitted or not, are kept. */
  startNew: (caseId: string) => string;
  update: (id: string, fn: (a: Attempt) => void) => void;
  discard: (caseId: string) => void;
};

const now = () => new Date().toISOString();
const newId = () => `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const useAttempts = create<Store>()(
  persist(
    (set, get) => ({
      attempts: {},
      current: {},
      start: (caseId) => {
        const existing = get().current[caseId];
        if (existing && get().attempts[existing]) return existing;
        return get().startNew(caseId);
      },
      startNew: (caseId) => {
        const id = newId();
        const a: Attempt = {
          id,
          caseId,
          createdAt: now(),
          updatedAt: now(),
          step: 0,
          showTimer: false,
          claims: {},
          queries: [],
          pushback: {},
          omissions: [],
          focus: {},
          decision: { recommendation: '', risks: '', nextSteps: '' },
        };
        set((s) => ({ attempts: { ...s.attempts, [id]: a }, current: { ...s.current, [caseId]: id } }));
        return id;
      },
      update: (id, fn) =>
        set((s) => {
          const prev = s.attempts[id];
          if (!prev) return s;
          const draft: Attempt = structuredClone(prev);
          fn(draft);
          // A submitted attempt is frozen: only view state (step, timer) may change.
          const next: Attempt = prev.submittedAt
            ? { ...prev, step: draft.step, showTimer: draft.showTimer }
            : { ...draft, updatedAt: now() };
          return { attempts: { ...s.attempts, [id]: next } };
        }),
      discard: (caseId) =>
        set((s) => {
          const id = s.current[caseId];
          if (id && s.attempts[id]?.submittedAt) return s; // submitted work is never deleted from here
          const attempts = { ...s.attempts };
          if (id) delete attempts[id];
          const current = { ...s.current };
          delete current[caseId];
          return { attempts, current };
        }),
    }),
    {
      name: `${STORAGE_NAMESPACE}:attempts`,
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
