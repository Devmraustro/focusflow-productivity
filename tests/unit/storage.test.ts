import { describe, expect, it, beforeEach } from "vitest";
import { readState, writeState, clearState, EMPTY_STATE, STORAGE_KEYS } from "@/services/storage";
import { DEFAULT_SETTINGS } from "@/types";

describe("storage service", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns an empty state when nothing is stored", () => {
    expect(readState()).toEqual(EMPTY_STATE);
  });

  it("round-trips a full state through localStorage", () => {
    const state = {
      version: 1,
      tasks: [
        {
          id: "task_a",
          title: "Read book",
          category: "study" as const,
          priority: "medium" as const,
          status: "todo" as const,
          estimatedPomodoros: 2,
          completedPomodoros: 0,
          createdAt: new Date().toISOString(),
        },
      ],
      sessions: [],
      goals: [],
      weeklyGoals: [],
      monthlyGoals: [],
      settings: DEFAULT_SETTINGS,
    };
    writeState({ ...state, weeklyGoals: [], monthlyGoals: [] } as never);
    expect(readState().tasks).toHaveLength(1);
    expect(readState().tasks[0]?.title).toBe("Read book");
  });

  it("backs up corrupted JSON and returns an empty state", () => {
    localStorage.setItem(STORAGE_KEYS.root, "{not json");
    const backupBefore = localStorage.getItem(`${STORAGE_KEYS.root}.backup`);
    expect(backupBefore).toBeNull();
    const state = readState();
    expect(state).toEqual(EMPTY_STATE);
    expect(localStorage.getItem(`${STORAGE_KEYS.root}.backup`)).toBe("{not json");
  });

  it("resets state when the stored object is missing required collections", () => {
    localStorage.setItem(STORAGE_KEYS.root, JSON.stringify({ version: 1, tasks: "not-an-array" }));
    expect(readState()).toEqual(EMPTY_STATE);
  });

  it("merges stored settings over defaults so missing keys never break the UI", () => {
    const partial = {
      version: 1,
      tasks: [],
      sessions: [],
      goals: [],
      settings: { theme: "light", focusDuration: 30 * 60 },
    };
    writeState(partial as never);
    const state = readState();
    expect(state.settings.theme).toBe("light");
    expect(state.settings.focusDuration).toBe(30 * 60);
    expect(state.settings.shortBreakDuration).toBe(DEFAULT_SETTINGS.shortBreakDuration);
    expect(state.settings.soundEnabled).toBe(DEFAULT_SETTINGS.soundEnabled);
  });

  it("ignores invalid theme values and falls back to the default", () => {
    const partial = {
      version: 1,
      tasks: [],
      sessions: [],
      goals: [],
      settings: { theme: "neon-pink" },
    };
    writeState(partial as never);
    expect(readState().settings.theme).toBe(DEFAULT_SETTINGS.theme);
  });

  it("clearState removes the persisted payload", () => {
    writeState(EMPTY_STATE);
    expect(localStorage.getItem(STORAGE_KEYS.root)).not.toBeNull();
    clearState();
    expect(localStorage.getItem(STORAGE_KEYS.root)).toBeNull();
  });
});
