import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEMO_PASSWORD, DEMO_USERS, getUserById } from '@/data/demoUsers';

interface AuthState {
  userId: string | null;
  loginAs: (userId: string) => void;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userId: null,
      loginAs: (userId) => {
        if (getUserById(userId)) set({ userId });
      },
      login: (email, password) => {
        const user = DEMO_USERS.find(
          (candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase(),
        );
        if (!user) {
          return { ok: false, error: 'No encontramos una cuenta con ese correo.' };
        }
        if (password !== DEMO_PASSWORD) {
          return { ok: false, error: 'La contraseña no es correcta. Usa la clave de demostración.' };
        }
        set({ userId: user.id });
        return { ok: true };
      },
      logout: () => set({ userId: null }),
    }),
    {
      name: 'newton-intranet-auth-v1',
      version: 1,
      partialize: (state) => ({ userId: state.userId }),
    },
  ),
);

export function useCurrentUser() {
  const userId = useAuthStore((state) => state.userId);
  return getUserById(userId);
}