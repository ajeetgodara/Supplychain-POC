import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type SessionState = {
  identity: string | null;
  role: string | null;
  setIdentity: (identity: string | null) => void;
  setRole: (role: string | null) => void;
  reset: () => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      identity: null,
      role: null,
      setIdentity: (identity) => set({ identity }),
      setRole: (role) => set({ role }),
      reset: () => set({ identity: null, role: null }),
    }),
    {
      name: 'supplychain-session',
    }
  )
);

