import { create } from "zustand";
import { DEFAULT_SETTINGS, type Settings, type Theme } from "@/types";
import { readState, writeState } from "@/services/storage";

interface SettingsStore extends Settings {
  hydrate: () => void;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const initial = readState().settings;

export const useSettingsStore = create<SettingsStore>((set) => ({
  ...initial,
  hydrate: () => set(readState().settings),
  update: (patch) => {
    set((state) => {
      const next = { ...state, ...patch };
      persist({ ...next, ...DEFAULT_SETTINGS });
      return next;
    });
  },
  reset: () => {
    set({ ...DEFAULT_SETTINGS });
    persist({ ...DEFAULT_SETTINGS });
  },
  toggleTheme: () => {
    set((state) => {
      const theme: Theme = state.theme === "dark" ? "light" : "dark";
      const next = { ...state, theme };
      persist(next);
      return { theme };
    });
  },
  setTheme: (theme) => {
    set((state) => {
      const next = { ...state, theme };
      persist(next);
      return { theme };
    });
  },
}));

function persist(settings: Settings) {
  const state = readState();
  writeState({ ...state, settings });
}
