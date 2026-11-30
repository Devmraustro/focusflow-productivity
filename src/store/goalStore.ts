import { create } from "zustand";
import type { DailyGoal, DailyGoalDraft } from "@/types";
import { readState, writeState } from "@/services/storage";
import { createId } from "@/utils/id";
import { todayKey } from "@/utils/date";

interface GoalStore {
  goals: DailyGoal[];
  hydrate: () => void;
  /** Upserts a goal for a given day; only one goal per day. */
  setForToday: (draft: DailyGoalDraft) => DailyGoal;
  getForDate: (dateKey: string) => DailyGoal | undefined;
  getToday: () => DailyGoal | undefined;
  replaceAll: (goals: DailyGoal[]) => void;
}

export const useGoalStore = create<GoalStore>((set, get) => ({
  goals: readState().goals,
  hydrate: () => set({ goals: readState().goals }),
  setForToday: (draft) => {
    const date = draft.date || todayKey();
    const next: DailyGoal = {
      id: createId("goal"),
      date,
      targetFocusMinutes: Math.max(0, Math.floor(draft.targetFocusMinutes)),
      targetCompletedTasks: Math.max(0, Math.floor(draft.targetCompletedTasks)),
    };
    set((state) => {
      // Replace any existing goal for this date.
      const goals = [next, ...state.goals.filter((g) => g.date !== date)];
      persist(goals);
      return { goals };
    });
    return next;
  },
  getForDate: (dateKey) => get().goals.find((g) => g.date === dateKey),
  getToday: () => get().goals.find((g) => g.date === todayKey()),
  replaceAll: (goals) => {
    persist(goals);
    set({ goals });
  },
}));

function persist(goals: DailyGoal[]) {
  const state = readState();
  writeState({ ...state, goals });
}
