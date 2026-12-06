import { chromeJSONStorage } from "@/lib/chrome-storage";
import type { UserInterface } from "@/types/user-types";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AUTH_KEY } from "@/consts/supabase-consts";

interface AuthState {
  user: UserInterface | null;
  setUser: (user: UserInterface | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  initializing: boolean;
  setInitializing: (initializing: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,

      setUser: (user) => set({ user }),

      loading: false,

      setLoading: (loading) => set({ loading }),

      initializing: true,
      setInitializing: (initializing) => set({ initializing }),
    }),
    {
      name: AUTH_KEY,
      storage: chromeJSONStorage,
    },
  ),
);

// Синхронизация между расширением и content script
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !changes[AUTH_KEY]) return;
  useAuthStore.persist.rehydrate();
});
