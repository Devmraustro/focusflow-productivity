import type { FocusSession } from "@/types";
import { todayKey } from "./date";

export interface HeatmapCell {
  date: string;
  focusMinutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

function isFocus(s: FocusSession): boolean {
  return s.mode === "focus" && s.status === "completed";
}

export function computeHeatmap(sessions: FocusSession[], weeks = 52): HeatmapCell[] {
  const minuteMap = new Map<string, number>();
  for (const s of sessions) {
    if (isFocus(s)) {
      const d = new Date(s.startedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      minuteMap.set(key, (minuteMap.get(key) ?? 0) + Math.round(s.actualDuration / 60));
    }
  }
  const today = new Date();
  const dayOfWeek = today.getDay();
  const endDate = new Date(today);
  endDate.setDate(today.getDate() - dayOfWeek + 6);
  const totalDays = weeks * 7;
  const startDate = new Date(endDate);
  startDate.setDate(endDate.getDate() - totalDays + 1);
  const maxMinutes = Math.max(1, ...Array.from(minuteMap.values()));
  const cells: HeatmapCell[] = [];
  const cursor = new Date(startDate);
  while (cursor <= endDate) {
    const key = todayKey(cursor);
    const minutes = minuteMap.get(key) ?? 0;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (minutes > 0) {
      const ratio = minutes / maxMinutes;
      if (ratio > 0.75) level = 4;
      else if (ratio > 0.5) level = 3;
      else if (ratio > 0.25) level = 2;
      else level = 1;
    }
    cells.push({ date: key, focusMinutes: minutes, level });
    cursor.setDate(cursor.getDate() + 1);
  }
  return cells;
}

export const HEATMAP_LEVEL_COLORS = {
  0: "var(--surface-2)",
  1: "#0e4429",
  2: "#006d32",
  3: "#26a641",
  4: "#39d353",
} as const;

export const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
export const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""] as const;
