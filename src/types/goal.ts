export interface DailyGoal {
  id: string;
  date: string;
  targetFocusMinutes: number;
  targetCompletedTasks: number;
}

export interface DailyGoalDraft {
  date: string;
  targetFocusMinutes: number;
  targetCompletedTasks: number;
}
