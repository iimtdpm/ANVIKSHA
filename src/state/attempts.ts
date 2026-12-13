import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CONFIG, STORAGE_NAMESPACE } from '../lib/config';
import type { CategoryId } from '../domain/case';
import type { Answer } from '../domain/retrieval';
import type { PushbackItem } from '../domain/pushback';
import type { AssistedStatus } from '../engine/kasauti-scoring';

export type ClaimWork = { category?: CategoryId; confidence?: number; evidence: string[]; note: string };
// The pre-pushback label stays in `claims`; a revision is stored here, so both states are kept (brief §7.2).
export type PushbackResponse = {
  choice?: 'hold' | 'revise';
  reason: string;
  revised: { category?: CategoryId; confidence?: number };
  at: string;
};
export type FocusWork = { assumption: string; argument: string; counterargument: string; limitation: string };

/** Assisted (rubric) points: illustrative for synthetic students, otherwise entered or confirmed by faculty. */
export type AssistedRecord = {
  evidenceInterpretation: number;
  omissionsFound: string[];
  focusReasoning: number;
  decisionQuality: number;
  focusDetail?: Record<string, boolean[]>;
  decisionDetail?: { evidence: number; risks: number; feasibility: number; uncertainties: number };
  status: AssistedStatus;
  by?: string;
  at?: string;
};

export type Attempt = {
  id: string;
  caseId: string;
  classCode: string;
  alias: string;
  synthetic?: boolean;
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
  reflection: string;
  importedQueries?: number;
  appeal?: string;
  effort?: string;
  satisfaction?: string;
  assisted?: AssistedRecord;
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
  /** Add the given attempts if they are not already stored (used for the judge demo attempt). */
  seed: (attempts: Attempt[]) => void;
  /** Remove every attempt, then seed again. */
  reset: (seedWith: Attempt[]) => void;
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
        const own = Object.values(get().attempts).filter((a) => !a.synthetic).length;
        const a: Attempt = {
          id,
          caseId,
          classCode: sessionStorage.getItem('seminar') || CONFIG.judgeClassCode,
          alias: `Student ${own + 1}`,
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
          reflection: '',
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
          // A submitted attempt is frozen. Only view state, the reflection and faculty marking may change;
          // a synthetic (demo) attempt keeps its illustrative marking and reflection.
          const next: Attempt = prev.submittedAt
            ? {
                ...prev,
                step: draft.step,
                showTimer: draft.showTimer,
                ...(!prev.synthetic
                  ? { appeal: draft.appeal, effort: draft.effort, satisfaction: draft.satisfaction }
                  : {}),
                reflection: prev.synthetic ? prev.reflection : draft.reflection,
                assisted: prev.synthetic ? prev.assisted : draft.assisted,
              }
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
      seed: (list) =>
        set((s) => {
          const missing = list.filter((a) => !s.attempts[a.id]);
          if (!missing.length) return s;
          return { attempts: { ...s.attempts, ...Object.fromEntries(missing.map((a) => [a.id, a])) } };
        }),
      reset: (list) => set({ attempts: Object.fromEntries(list.map((a) => [a.id, a])), current: {} }),
    }),
    {
      name: `${STORAGE_NAMESPACE}:attempts:r2`,
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, version) => {
        const state = persisted as { attempts?: Record<string, Attempt>; current?: Record<string, string> };
        if (version < 2 && state.attempts) {
          let n = 0;
          for (const a of Object.values(state.attempts)) {
            n += 1;
            a.classCode ??= CONFIG.judgeClassCode;
            a.alias ??= `Student ${n}`;
            a.reflection ??= '';
          }
        }
        return state as Store;
      },
    },
  ),
);
