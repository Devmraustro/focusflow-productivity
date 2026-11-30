export interface DailyGoal {
  id: string;
  date: string;
  targetFocusMinutes: number;
  targetCompletedTasks: number;
}

export interface WeeklyGoal {
  id: string;
  weekStart: string;
  targetFocusMinutes: number;
  targetCompletedTasks: number;
}

export interface MonthlyGoal {
  id: string;
  monthKey: string;
  targetFocusMinutes: number;
  targetCompletedTasks: number;
}

export interface DailyGoalDraft {
  date: string;
  targetFocusMinutes: number;
  targetCompletedTasks: number;
}
