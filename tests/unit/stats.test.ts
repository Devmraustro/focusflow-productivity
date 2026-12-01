import { describe, expect, it, beforeEach } from "vitest";
import { computeDailyStats, type DailyStats } from "@/hooks/useStats";
import type { FocusSession, Task } from "@/types";

describe("computeDailyStats", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns zeros for an empty day", () => {
    const stats = computeDailyStats("2025-01-01", [], []);
    expect(stats.focusMinutes).toBe(0);
    expect(stats.focusSessions).toBe(0);
    expect(stats.completedTasks).toBe(0);
  });

  it("sums focus minutes from completed focus sessions on that day only", () => {
    const dayKey = todayKey();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const sessions: FocusSession[] = [
      { id: "s1", mode: "focus", plannedDuration: 25 * 60, actualDuration: 25 * 60, startedAt: new Date().toISOString(), endedAt: new Date().toISOString(), status: "completed" },
      { id: "s2", mode: "short-break", plannedDuration: 5 * 60, actualDuration: 5 * 60, startedAt: new Date().toISOString(), endedAt: new Date().toISOString(), status: "completed" },
      { id: "s3", mode: "focus", plannedDuration: 25 * 60, actualDuration: 10 * 60, startedAt: new Date().toISOString(), endedAt: new Date().toISOString(), status: "interrupted" },
      { id: "s4", mode: "focus", plannedDuration: 25 * 60, actualDuration: 25 * 60, startedAt: yesterday.toISOString(), endedAt: yesterday.toISOString(), status: "completed" },
    ];
    const stats = computeDailyStats(dayKey, sessions, []);
    expect(stats.focusSessions).toBe(1);
    expect(stats.focusMinutes).toBe(25);
  });

  it("counts tasks completed today by reading their completedAt timestamp", () => {
    const dayKey = todayKey();
    const tasks: Task[] = [
      { id: "t1", title: "Done today", category: "programming", priority: "high", status: "completed", estimatedPomodoros: 1, completedPomodoros: 1, createdAt: new Date().toISOString(), completedAt: new Date().toISOString(), subtasks: [] },
      { id: "t2", title: "Still open", category: "programming", priority: "high", status: "todo", estimatedPomodoros: 1, completedPomodoros: 0, createdAt: new Date().toISOString(), subtasks: [] },
    ];
    const stats: DailyStats = computeDailyStats(dayKey, [], tasks);
    expect(stats.completedTasks).toBe(1);
  });

  it("does not include yesterday's completed tasks in today's stats", () => {
    const dayKey = todayKey();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const tasks: Task[] = [
      { id: "t1", title: "Done yesterday", category: "programming", priority: "high", status: "completed", estimatedPomodoros: 1, completedPomodoros: 1, createdAt: yesterday.toISOString(), completedAt: yesterday.toISOString(), subtasks: [] },
    ];
    const stats = computeDailyStats(dayKey, [], tasks);
    expect(stats.completedTasks).toBe(0);
  });
});

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}
