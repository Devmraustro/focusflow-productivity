export type TimerMode = "focus" | "short-break" | "long-break";

export type SessionStatus = "completed" | "interrupted";

export interface FocusSession {
  id: string;
  taskId?: string;
  mode: TimerMode;
  plannedDuration: number;
  actualDuration: number;
  startedAt: string;
  endedAt?: string;
  status: SessionStatus;
}
