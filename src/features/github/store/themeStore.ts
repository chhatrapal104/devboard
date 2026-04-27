/**
 * themeStore.ts — Zustand store
 *
 * Architecture decision: Theme is global UI state that doesn't need
 * the full Redux machinery (no time-travel debugging, no middleware,
 * no complex selectors). Zustand's minimal API is a perfect fit here.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ThemeStore {
  isDark: boolean;
  toggle: () => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      isDark: false,
      toggle: () => set((s) => ({ isDark: !s.isDark })),
    }),
    { name: "devboard-theme" }
  )
);
