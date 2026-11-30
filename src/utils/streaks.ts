import type { FocusSession } from "@/types";
import { todayKey } from "./date";

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  activeDaysThisMonth: number;
  totalActiveDays: number;
}

function isFocus(s: FocusSession): boolean {
  return s.mode === "focus" && s.status === "completed";
}

export function getActiveFocusDays(sessions: FocusSession[]): Set<string> {
  const days = new Set<string>();
  for (const s of sessions) {
    if (isFocus(s)) {
      const d = new Date(s.startedAt);
      days.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    }
  }
  return days;
}

export function computeStreaks(sessions: FocusSession[]): StreakData {
  const activeDays = getActiveFocusDays(sessions);
  const today = new Date();
  const todayK = todayKey(today);
  let currentStreak = 0;
  let cursor = new Date(today);
  if (!activeDays.has(todayK)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDays.has(todayKey(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  const sortedDays = Array.from(activeDays).sort();
  let longestStreak = 0;
  let runningStreak = 0;
  let prevDate: Date | null = null;
  for (const dayKey of sortedDays) {
    const d = new Date(dayKey + "T00:00:00");
    if (prevDate) {
      const diff = Math.round((d.getTime() - prevDate.getTime()) / 86400000);
      if (diff === 1) runningStreak++;
      else runningStreak = 1;
    } else {
      runningStreak = 1;
    }
    if (runningStreak > longestStreak) longestStreak = runningStreak;
    prevDate = d;
  }
  const monthPrefix = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  let activeDaysThisMonth = 0;
  for (const day of activeDays) {
    if (day.startsWith(monthPrefix)) activeDaysThisMonth++;
  }
  return { currentStreak, longestStreak, activeDaysThisMonth, totalActiveDays: activeDays.size };
}
