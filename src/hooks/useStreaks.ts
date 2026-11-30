import { useMemo } from "react";
import { useSessionStore } from "@/store/sessionStore";
import { computeStreaks, type StreakData } from "@/utils/streaks";

export function useStreaks(): StreakData {
  const sessions = useSessionStore((s) => s.sessions);
  return useMemo(() => computeStreaks(sessions), [sessions]);
}
