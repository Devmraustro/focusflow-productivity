import { useMemo } from "react";
import { useSessionStore } from "@/store/sessionStore";
import { useTaskStore } from "@/store/taskStore";
import { isSameLocalDay, lastSevenDayKeys, todayKey } from "@/utils/date";
import type { FocusSession, Task } from "@/types";

export interface DailyStats {
  dateKey: string;
  focusMinutes: number;
  focusSeconds: number;
  focusSessions: number;
  completedTasks: number;
}

export interface WeeklyStats {
  days: DailyStats[];
  totalFocusMinutes: number;
  totalFocusSessions: number;
  totalCompletedTasks: number;
  mostProductiveDay: DailyStats | null;
  averageCompletionRate: number;
}

function isFocus(s: FocusSession): boolean {
  return s.mode === "focus" && s.status === "completed";
}

export function computeDailyStats(dateKey: string, sessions: FocusSession[], tasks: Task[]): DailyStats {
  const focusForDay = sessions.filter((s) => isSameLocalDay(s.startedAt) && isFocus(s) && todayKey(new Date(s.startedAt)) === dateKey);
  const focusSeconds = focusForDay.reduce((acc, s) => acc + s.actualDuration, 0);
  const completedTasks = tasks.filter(
    (t) => t.status === "completed" && t.completedAt && todayKey(new Date(t.completedAt)) === dateKey,
  ).length;
  return {
    dateKey,
    focusSeconds,
    focusMinutes: Math.round(focusSeconds / 60),
    focusSessions: focusForDay.length,
    completedTasks,
  };
}

export function useWeeklyStats(): WeeklyStats {
  const sessions = useSessionStore((s) => s.sessions);
  const tasks = useTaskStore((s) => s.tasks);

  return useMemo(() => {
    const keys = lastSevenDayKeys();
    const days = keys.map((k) => computeDailyStats(k, sessions, tasks));
    const totalFocusMinutes = days.reduce((a, d) => a + d.focusMinutes, 0);
    const totalFocusSessions = days.reduce((a, d) => a + d.focusSessions, 0);
    const totalCompletedTasks = days.reduce((a, d) => a + d.completedTasks, 0);
    const productiveDays = days.filter((d) => d.focusMinutes > 0 || d.completedTasks > 0);
    const mostProductiveDay =
      productiveDays.length === 0
        ? null
        : productiveDays.reduce((best, d) => (d.focusMinutes > best.focusMinutes ? d : best), productiveDays[0] as DailyStats);
    return {
      days,
      totalFocusMinutes,
      totalFocusSessions,
      totalCompletedTasks,
      mostProductiveDay: mostProductiveDay ?? null,
      averageCompletionRate: 0,
    };
  }, [sessions, tasks]);
}

export function useTodayStats(): DailyStats {
  const sessions = useSessionStore((s) => s.sessions);
  const tasks = useTaskStore((s) => s.tasks);
  return useMemo(() => computeDailyStats(todayKey(), sessions, tasks), [sessions, tasks]);
}
