export type TaskPriority = "low" | "medium" | "high";

export type TaskStatus = "todo" | "in-progress" | "completed";

export type TaskCategory =
  | "study"
  | "programming"
  | "personal"
  | "business"
  | "health";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export type RecurringPattern = "none" | "daily" | "weekly" | "monthly";

export interface RecurringConfig {
  pattern: RecurringPattern;
  daysOfWeek?: number[];
  dayOfMonth?: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  createdAt: string;
  completedAt?: string;
  subtasks: Subtask[];
  recurring?: RecurringConfig;
  actualMinutesSpent?: number;
}

export interface TaskDraft {
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate?: string;
  estimatedPomodoros: number;
  subtasks?: { title: string }[];
  recurring?: RecurringConfig;
}
