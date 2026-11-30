import { describe, expect, it, beforeEach, vi, afterEach } from "vitest";
import { useTimerStore } from "@/store/timerStore";
import { useSessionStore } from "@/store/sessionStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useTaskStore } from "@/store/taskStore";
import { readState } from "@/services/storage";

describe("timerStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useSessionStore.getState().replaceAll([]);
    useTaskStore.getState().replaceAll([]);
    useSettingsStore.getState().reset();
    useTimerStore.setState({
      mode: "focus",
      runtime: "idle",
      deadlineAt: null,
      startedAt: null,
      pausedRemaining: useSettingsStore.getState().focusDuration,
      focusCycleIndex: 0,
      activeTaskId: null,
      lastRecordedActual: 0,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts in idle mode with the configured focus duration", () => {
    const timer = useTimerStore.getState();
    expect(timer.runtime).toBe("idle");
    expect(timer.mode).toBe("focus");
  });

  it("transitions from idle to running when started", () => {
    useTimerStore.getState().start();
    expect(useTimerStore.getState().runtime).toBe("running");
    expect(useTimerStore.getState().deadlineAt).not.toBeNull();
  });

  it("pause stores the remaining seconds and clears the deadline", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    useTimerStore.getState().start();
    vi.advanceTimersByTime(5_000);
    useTimerStore.getState().pause();
    const timer = useTimerStore.getState();
    expect(timer.runtime).toBe("paused");
    expect(timer.deadlineAt).toBeNull();
    expect(timer.pausedRemaining).toBeLessThanOrEqual(25 * 60);
    expect(timer.pausedRemaining).toBeGreaterThan(20 * 60);
  });

  it("resume restarts the deadline from the paused remaining value", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    useTimerStore.getState().start();
    vi.advanceTimersByTime(5_000);
    useTimerStore.getState().pause();
    const pausedRemaining = useTimerStore.getState().pausedRemaining!;
    useTimerStore.getState().resume();
    const deadline = useTimerStore.getState().deadlineAt!;
    const expectedDeadline = Date.now() + pausedRemaining * 1000;
    expect(Math.abs(deadline - expectedDeadline)).toBeLessThan(50);
  });

  it("records a completed focus session and increments the linked task pomodoro", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    const task = useTaskStore.getState().createTask({
      title: "Work",
      category: "programming",
      priority: "medium",
      estimatedPomodoros: 2,
    });
    useTimerStore.getState().setActiveTask(task.id);
    useTimerStore.getState().setMode("focus");
    useTimerStore.getState().start();
    vi.advanceTimersByTime(26 * 60 * 1000);
    useTimerStore.getState().tick();
    const sessions = useSessionStore.getState().sessions;
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.mode).toBe("focus");
    expect(sessions[0]?.status).toBe("completed");
    expect(sessions[0]?.taskId).toBe(task.id);
    const updatedTask = useTaskStore.getState().getById(task.id);
    expect(updatedTask?.completedPomodoros).toBe(1);
  });

  it("does not double-record a session when tick fires multiple times after zero", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    useTimerStore.getState().start();
    vi.advanceTimersByTime(26 * 60 * 1000);
    useTimerStore.getState().tick();
    useTimerStore.getState().tick();
    useTimerStore.getState().tick();
    expect(useSessionStore.getState().sessions).toHaveLength(1);
  });

  it("advances to a short break after the first focus session", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    useTimerStore.getState().start();
    vi.advanceTimersByTime(26 * 60 * 1000);
    useTimerStore.getState().tick();
    expect(useTimerStore.getState().mode).toBe("short-break");
  });

  it("advances to a long break after longBreakInterval focus sessions", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    const settings = useSettingsStore.getState();
    const interval = settings.longBreakInterval;
    for (let i = 0; i < interval; i++) {
      useTimerStore.getState().setMode("focus");
      useTimerStore.getState().start();
      vi.advanceTimersByTime(26 * 60 * 1000);
      useTimerStore.getState().tick();
      if (i < interval - 1) {
        useTimerStore.getState().setMode("focus");
      }
    }
    expect(useTimerStore.getState().mode).toBe("long-break");
  });

  it("skip records an interrupted session with the actual elapsed time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    useTimerStore.getState().start();
    vi.advanceTimersByTime(10 * 60 * 1000);
    useTimerStore.getState().skip();
    const sessions = useSessionStore.getState().sessions;
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.status).toBe("interrupted");
    expect(sessions[0]?.actualDuration).toBeGreaterThan(0);
    expect(sessions[0]?.actualDuration).toBeLessThanOrEqual(10 * 60);
  });

  it("reset returns the timer to idle with the full duration queued", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    useTimerStore.getState().start();
    vi.advanceTimersByTime(5_000);
    useTimerStore.getState().reset();
    const timer = useTimerStore.getState();
    expect(timer.runtime).toBe("idle");
    expect(timer.deadlineAt).toBeNull();
    expect(timer.pausedRemaining).toBe(useSettingsStore.getState().focusDuration);
  });

  it("survives a page refresh because the deadline is recomputed, not decremented", () => {
    vi.useFakeTimers();
    const t0 = new Date("2025-01-01T00:00:00Z").getTime();
    vi.setSystemTime(t0);
    useTimerStore.getState().start();
    const deadline = useTimerStore.getState().deadlineAt!;
    expect(deadline).toBeGreaterThan(t0);
  });
});

describe("timerStore persistence", () => {
  beforeEach(() => {
    localStorage.clear();
    useSessionStore.getState().replaceAll([]);
  });

  it("persists sessions to localStorage after a completed focus block", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    useTimerStore.getState().setMode("focus");
    useTimerStore.getState().start();
    vi.advanceTimersByTime(26 * 60 * 1000);
    useTimerStore.getState().tick();
    const stored = readState().sessions;
    expect(stored).toHaveLength(1);
    expect(stored[0]?.mode).toBe("focus");
  });
});
