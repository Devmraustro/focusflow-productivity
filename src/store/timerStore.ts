import { create } from "zustand";
import type { TimerMode } from "@/types";
import { useSettingsStore } from "./settingsStore";
import { useSessionStore } from "./sessionStore";
import { useTaskStore } from "./taskStore";
import { nowMs, nowIso } from "@/utils/now";

export type TimerRuntime = "idle" | "running" | "paused" | "finished";

interface TimerStore {
  mode: TimerMode;
  runtime: TimerRuntime;
  /** Wall-clock deadline in ms. We never decrement seconds; we recompute the
   * remaining time from this value, so background-tab throttling or sleep
   * can't silently lose time. */
  deadlineAt: number | null;
  startedAt: string | null;
  pausedRemaining: number | null;
  /** Number of focus sessions completed in the current pomodoro cycle,
   * used to decide whether the next break is short or long. */
  focusCycleIndex: number;
  /** Task id the current focus session is bound to, if any. */
  activeTaskId: string | null;
  /** Snapshot of seconds remaining when the timer last reported it, used to
   * avoid double-recording on completion. */
  lastRecordedActual: number;

  setMode: (mode: TimerMode) => void;
  setActiveTask: (taskId: string | null) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  /** Called by the UI tick: returns remaining seconds and records the session
   *  the first time it sees the timer reach zero. */
  tick: () => number;
  /** Skip the current session — records it as interrupted and advances mode. */
  skip: () => void;
}

const DURATION_BY_MODE: Record<TimerMode, (s: ReturnType<typeof useSettingsStore.getState>) => number> = {
  focus: (s) => s.focusDuration,
  "short-break": (s) => s.shortBreakDuration,
  "long-break": (s) => s.longBreakDuration,
};

function nextModeAfter(current: TimerMode, focusCycleIndex: number): {
  mode: TimerMode;
  nextFocusCycleIndex: number;
} {
  if (current === "focus") {
    const completed = focusCycleIndex + 1;
    const interval = useSettingsStore.getState().longBreakInterval;
    const isLong = completed > 0 && completed % interval === 0;
    // Increment the cycle counter when leaving a focus session so the
    // long-break check on the next rotation can see the right count.
    return { mode: isLong ? "long-break" : "short-break", nextFocusCycleIndex: completed };
  }
  // Leaving a break → going back to focus. Reset the cycle after a long break.
  return { mode: "focus", nextFocusCycleIndex: current === "long-break" ? 0 : focusCycleIndex };
}

export const useTimerStore = create<TimerStore>((set, get) => ({
  mode: "focus",
  runtime: "idle",
  deadlineAt: null,
  startedAt: null,
  pausedRemaining: null,
  focusCycleIndex: 0,
  activeTaskId: null,
  lastRecordedActual: 0,

  setMode: (mode) => {
    const settings = useSettingsStore.getState();
    const duration = DURATION_BY_MODE[mode](settings);
    set({
      mode,
      runtime: "idle",
      deadlineAt: null,
      startedAt: null,
      pausedRemaining: duration,
      lastRecordedActual: 0,
    });
  },

  setActiveTask: (taskId) => set({ activeTaskId: taskId }),

  start: () => {
    const state = get();
    if (state.runtime === "running") return;
    const settings = useSettingsStore.getState();
    const duration =
      state.pausedRemaining ??
      DURATION_BY_MODE[state.mode](settings);
    const deadline = nowMs() + duration * 1000;
    set({
      runtime: "running",
      deadlineAt: deadline,
      startedAt: state.startedAt ?? nowIso(),
      pausedRemaining: null,
      lastRecordedActual: 0,
    });
  },

  pause: () => {
    const state = get();
    if (state.runtime !== "running" || state.deadlineAt === null) return;
    const remaining = Math.max(0, Math.ceil((state.deadlineAt - nowMs()) / 1000));
    set({
      runtime: "paused",
      pausedRemaining: remaining,
      deadlineAt: null,
    });
  },

  resume: () => {
    const state = get();
    if (state.runtime !== "paused" || state.pausedRemaining === null) return;
    set({
      runtime: "running",
      deadlineAt: nowMs() + state.pausedRemaining * 1000,
      pausedRemaining: null,
    });
  },

  reset: () => {
    const settings = useSettingsStore.getState();
    const state = get();
    const duration = DURATION_BY_MODE[state.mode](settings);
    set({
      runtime: "idle",
      deadlineAt: null,
      startedAt: null,
      pausedRemaining: duration,
      lastRecordedActual: 0,
    });
  },

  tick: () => {
    const state = get();
    if (state.runtime !== "running" || state.deadlineAt === null) {
      // Idle / paused — report the frozen remaining value.
      if (state.pausedRemaining !== null) return state.pausedRemaining;
      const settings = useSettingsStore.getState();
      return DURATION_BY_MODE[state.mode](settings);
    }
    const remaining = Math.max(0, Math.ceil((state.deadlineAt - nowMs()) / 1000));
    if (remaining > 0) return remaining;

    // First time we observe zero — record exactly once.
    if (state.lastRecordedActual === 0) {
      const settings = useSettingsStore.getState();
      const planned = DURATION_BY_MODE[state.mode](settings);
      const sessions = useSessionStore.getState();
      sessions.record({
        taskId: state.activeTaskId ?? undefined,
        mode: state.mode,
        plannedDuration: planned,
        actualDuration: planned,
        status: "completed",
        startedAt: state.startedAt ?? nowIso(),
      });
      if (state.mode === "focus" && state.activeTaskId) {
        useTaskStore.getState().incrementPomodoro(state.activeTaskId);
      }
      const { mode: nextMode, nextFocusCycleIndex } = nextModeAfter(state.mode, state.focusCycleIndex);
      const nextDuration = DURATION_BY_MODE[nextMode](settings);
      set({
        runtime: "finished",
        deadlineAt: null,
        // Reset startedAt so the next start records a fresh timestamp.
        startedAt: null,
        // Pause at full duration so the UI shows the upcoming session ready.
        pausedRemaining: nextDuration,
        lastRecordedActual: 0,
        mode: nextMode,
        // Always apply nextFocusCycleIndex — it's already the right value
        // whether we just finished a focus or a break.
        focusCycleIndex: nextFocusCycleIndex,
        activeTaskId: nextMode === "focus" ? state.activeTaskId : null,
      });
      return 0;
    }
    return 0;
  },

  skip: () => {
    const state = get();
    const settings = useSettingsStore.getState();
    const planned = DURATION_BY_MODE[state.mode](settings);
    if (state.startedAt && state.lastRecordedActual === 0) {
      const elapsed = Math.min(
        planned,
        Math.max(0, Math.round((nowMs() - new Date(state.startedAt).getTime()) / 1000)),
      );
      useSessionStore.getState().record({
        taskId: state.activeTaskId ?? undefined,
        mode: state.mode,
        plannedDuration: planned,
        actualDuration: elapsed,
        status: "interrupted",
        startedAt: state.startedAt,
      });
    }
    const { mode: nextMode, nextFocusCycleIndex } = nextModeAfter(state.mode, state.focusCycleIndex);
    const nextDuration = DURATION_BY_MODE[nextMode](settings);
    set({
      runtime: "idle",
      deadlineAt: null,
      startedAt: null,
      pausedRemaining: nextDuration,
      lastRecordedActual: 0,
      mode: nextMode,
      focusCycleIndex: nextMode === "focus" ? nextFocusCycleIndex : state.focusCycleIndex,
      activeTaskId: nextMode === "focus" ? state.activeTaskId : null,
    });
  },
}));
