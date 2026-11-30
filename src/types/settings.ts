export type Theme = "light" | "dark";

export interface Settings {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number;
  soundEnabled: boolean;
  theme: Theme;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  keyboardShortcutsEnabled: boolean;
  deepFocusMode: boolean;
  ambientSound: "none" | "rain" | "ocean" | "cafe" | "forest" | "fire";
}

export const DEFAULT_SETTINGS: Settings = {
  focusDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  longBreakInterval: 4,
  soundEnabled: true,
  theme: "dark",
  autoStartBreaks: false,
  autoStartPomodoros: false,
  keyboardShortcutsEnabled: true,
  deepFocusMode: false,
  ambientSound: "none",
};
