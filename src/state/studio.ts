import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_NAMESPACE } from '../lib/config';
import type { Case } from '../domain/case';

// Cases authored in the Case Studio, stored in this browser (DATA_STORE = local). A case is playable by students
// only once it is published, which the Studio allows only after validateKey passes with every claim approved.
type Studio = {
  cases: Record<string, Case>;
  unlocked: boolean;
  /** The name stamped on approvals and on confirmed marking. */
  approver: string;
  save: (c: Case) => void;
  remove: (id: string) => void;
  setApprover: (name: string) => void;
  unlock: () => void;
  lock: () => void;
  reset: () => void;
};

// The passcode gate lasts for this tab's session (sessionStorage), so a reload does not lock the page again, but a
// new visit does. It is a classroom convenience, not security: the passcode ships in the client bundle.
const UNLOCK_KEY = `${STORAGE_NAMESPACE}:faculty-unlocked`;
const session = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

export const useStudio = create<Studio>()(
  persist(
    (set) => ({
      cases: {},
      unlocked: session()?.getItem(UNLOCK_KEY) === '1',
      approver: '',
      save: (c) =>
        set((s) => ({ cases: { ...s.cases, [c.id]: { ...c, updated_at: new Date().toISOString() } } })),
      remove: (id) =>
        set((s) => {
          const cases = { ...s.cases };
          delete cases[id];
          return { cases };
        }),
      setApprover: (approver) => set({ approver }),
      unlock: () => {
        session()?.setItem(UNLOCK_KEY, '1');
        set({ unlocked: true });
      },
      lock: () => {
        session()?.removeItem(UNLOCK_KEY);
        set({ unlocked: false });
      },
      // Reset clears authored cases and the approver name; it keeps the gate as it is, so a judge is not locked out.
      reset: () => set({ cases: {}, approver: '' }),
    }),
    {
      name: `${STORAGE_NAMESPACE}:studio`,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ cases: s.cases, approver: s.approver }),
    },
  ),
);
