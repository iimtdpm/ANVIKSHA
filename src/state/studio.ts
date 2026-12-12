import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_NAMESPACE } from '../lib/config';
import type { Case } from '../domain/case';

// Cases authored in the Case Studio, stored in this browser (DATA_STORE = local). A case is playable by students
// only once it is published, which the Studio allows only after validateKey passes with every claim approved.
type Studio = {
  cases: Record<string, Case>;
  unlocked: boolean;
  save: (c: Case) => void;
  remove: (id: string) => void;
  unlock: () => void;
  lock: () => void;
  reset: () => void;
};

export const useStudio = create<Studio>()(
  persist(
    (set) => ({
      cases: {},
      unlocked: false,
      save: (c) =>
        set((s) => ({ cases: { ...s.cases, [c.id]: { ...c, updated_at: new Date().toISOString() } } })),
      remove: (id) =>
        set((s) => {
          const cases = { ...s.cases };
          delete cases[id];
          return { cases };
        }),
      unlock: () => set({ unlocked: true }),
      lock: () => set({ unlocked: false }),
      reset: () => set({ cases: {}, unlocked: false }),
    }),
    {
      name: `${STORAGE_NAMESPACE}:studio`,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // The passcode gate is per session: it is not remembered across visits.
      partialize: (s) => ({ cases: s.cases }),
    },
  ),
);
