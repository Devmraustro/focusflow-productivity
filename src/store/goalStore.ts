import { create } from "zustand";
import type { DailyGoal, DailyGoalDraft, WeeklyGoal, MonthlyGoal } from "@/types";
import { readState, writeState } from "@/services/storage";
import { createId } from "@/utils/id";
import { todayKey, startOfWeek } from "@/utils/date";

interface GoalStore {
  goals: DailyGoal[];
  weeklyGoals: WeeklyGoal[];
  monthlyGoals: MonthlyGoal[];
  hydrate: () => void;
  setForToday: (draft: DailyGoalDraft) => DailyGoal;
  getForDate: (dateKey: string) => DailyGoal | undefined;
  getToday: () => DailyGoal | undefined;
  setWeeklyGoal: (targetFocusMinutes: number, targetCompletedTasks: number) => WeeklyGoal;
  getThisWeekGoal: () => WeeklyGoal | undefined;
  setMonthlyGoal: (targetFocusMinutes: number, targetCompletedTasks: number) => MonthlyGoal;
  getThisMonthGoal: () => MonthlyGoal | undefined;
  replaceAll: (goals: DailyGoal[]) => void;
}

function weekStartKey(): string {
  const d = startOfWeek();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function monthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export const useGoalStore = create<GoalStore>((set, get) => ({
  goals: readState().goals,
  weeklyGoals: readState().weeklyGoals,
  monthlyGoals: readState().monthlyGoals,
  hydrate: () => set({ goals: readState().goals, weeklyGoals: readState().weeklyGoals, monthlyGoals: readState().monthlyGoals }),
  setForToday: (draft) => {
    const date = draft.date || todayKey();
    const next: DailyGoal = { id: createId("goal"), date, targetFocusMinutes: Math.max(0, Math.floor(draft.targetFocusMinutes)), targetCompletedTasks: Math.max(0, Math.floor(draft.targetCompletedTasks)) };
    set((state) => { const goals = [next, ...state.goals.filter((g) => g.date !== date)]; persist(goals, state.weeklyGoals, state.monthlyGoals); return { goals }; });
    return next;
  },
  getForDate: (dateKey) => get().goals.find((g) => g.date === dateKey),
  getToday: () => get().goals.find((g) => g.date === todayKey()),
  setWeeklyGoal: (targetFocusMinutes, targetCompletedTasks) => {
    const weekStart = weekStartKey();
    const next: WeeklyGoal = { id: createId("wgoal"), weekStart, targetFocusMinutes: Math.max(0, Math.floor(targetFocusMinutes)), targetCompletedTasks: Math.max(0, Math.floor(targetCompletedTasks)) };
    set((state) => { const weeklyGoals = [next, ...state.weeklyGoals.filter((g) => g.weekStart !== weekStart)]; persist(state.goals, weeklyGoals, state.monthlyGoals); return { weeklyGoals }; });
    return next;
  },
  getThisWeekGoal: () => get().weeklyGoals.find((g) => g.weekStart === weekStartKey()),
  setMonthlyGoal: (targetFocusMinutes, targetCompletedTasks) => {
    const month = monthKey();
    const next: MonthlyGoal = { id: createId("mgoal"), monthKey: month, targetFocusMinutes: Math.max(0, Math.floor(targetFocusMinutes)), targetCompletedTasks: Math.max(0, Math.floor(targetCompletedTasks)) };
    set((state) => { const monthlyGoals = [next, ...state.monthlyGoals.filter((g) => g.monthKey !== month)]; persist(state.goals, state.weeklyGoals, monthlyGoals); return { monthlyGoals }; });
    return next;
  },
  getThisMonthGoal: () => get().monthlyGoals.find((g) => g.monthKey === monthKey()),
  replaceAll: (goals) => { const state = get(); persist(goals, state.weeklyGoals, state.monthlyGoals); set({ goals }); },
}));

function persist(goals: DailyGoal[], weeklyGoals: WeeklyGoal[], monthlyGoals: MonthlyGoal[]) {
  const state = readState();
  writeState({ ...state, goals, weeklyGoals, monthlyGoals });
}
