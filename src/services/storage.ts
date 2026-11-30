import { DEFAULT_SETTINGS, type Settings, type Task, type FocusSession, type DailyGoal } from "@/types";

export const STORAGE_VERSION = 1 as const;

export interface StorageSchema {
  version: number;
  tasks: Task[];
  sessions: FocusSession[];
  goals: DailyGoal[];
  settings: Settings;
}

export const STORAGE_KEYS = {
  root: "focusflow:v1",
} as const;

export const EMPTY_STATE: StorageSchema = {
  version: STORAGE_VERSION,
  tasks: [],
  sessions: [],
  goals: [],
  settings: DEFAULT_SETTINGS,
};

/**
 * Returns true when the value looks like a valid persisted FocusFlow state.
 * We accept either the legacy un-versioned shape or the current versioned one;
 * everything else is treated as corrupted and reset.
 */
function looksLikeState(value: unknown): value is Partial<StorageSchema> {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (!Array.isArray(v.tasks)) return false;
  if (!Array.isArray(v.sessions)) return false;
  if (!Array.isArray(v.goals)) return false;
  if (!v.settings || typeof v.settings !== "object") return false;
  return true;
}

/**
 * Merges persisted settings over defaults so missing fields never break the app
 * after we ship new options in a later release.
 */
function normalizeSettings(value: unknown): Settings {
  if (!value || typeof value !== "object") return DEFAULT_SETTINGS;
  const s = value as Partial<Settings>;
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    focusDuration: typeof s.focusDuration === "number" ? s.focusDuration : DEFAULT_SETTINGS.focusDuration,
    shortBreakDuration:
      typeof s.shortBreakDuration === "number" ? s.shortBreakDuration : DEFAULT_SETTINGS.shortBreakDuration,
    longBreakDuration:
      typeof s.longBreakDuration === "number" ? s.longBreakDuration : DEFAULT_SETTINGS.longBreakDuration,
    longBreakInterval:
      typeof s.longBreakInterval === "number" ? s.longBreakInterval : DEFAULT_SETTINGS.longBreakInterval,
    soundEnabled: typeof s.soundEnabled === "boolean" ? s.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    theme: s.theme === "light" || s.theme === "dark" ? s.theme : DEFAULT_SETTINGS.theme,
    autoStartBreaks:
      typeof s.autoStartBreaks === "boolean" ? s.autoStartBreaks : DEFAULT_SETTINGS.autoStartBreaks,
    autoStartPomodoros:
      typeof s.autoStartPomodoros === "boolean" ? s.autoStartPomodoros : DEFAULT_SETTINGS.autoStartPomodoros,
  };
}

export function readState(): StorageSchema {
  if (typeof window === "undefined") return EMPTY_STATE;
  const raw = window.localStorage.getItem(STORAGE_KEYS.root);
  if (!raw) return EMPTY_STATE;

  try {
    const parsed = JSON.parse(raw);
    if (!looksLikeState(parsed)) {
      // Don't silently destroy user data; back it up before resetting.
      window.localStorage.setItem(`${STORAGE_KEYS.root}.backup`, raw);
      return EMPTY_STATE;
    }
    return {
      version: STORAGE_VERSION,
      tasks: parsed.tasks ?? [],
      sessions: parsed.sessions ?? [],
      goals: parsed.goals ?? [],
      settings: normalizeSettings(parsed.settings),
    };
  } catch {
    // Corrupted JSON — fall back to a fresh state but stash the broken payload.
    window.localStorage.setItem(`${STORAGE_KEYS.root}.backup`, raw);
    return EMPTY_STATE;
  }
}

export function writeState(state: StorageSchema): void {
  if (typeof window === "undefined") return;
  const payload: StorageSchema = { ...state, version: STORAGE_VERSION };
  window.localStorage.setItem(STORAGE_KEYS.root, JSON.stringify(payload));
}

export function clearState(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEYS.root);
}
