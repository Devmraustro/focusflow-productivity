import { create } from "zustand";
import type { FocusSession, SessionStatus, TimerMode } from "@/types";
import { readState, writeState } from "@/services/storage";
import { createId } from "@/utils/id";
import { nowIso } from "@/utils/now";

interface SessionStore {
  sessions: FocusSession[];
  hydrate: () => void;
  record: (input: {
    taskId?: string;
    mode: TimerMode;
    plannedDuration: number;
    actualDuration: number;
    status: SessionStatus;
    startedAt: string;
  }) => FocusSession;
  replaceAll: (sessions: FocusSession[]) => void;
  clearAll: () => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  sessions: readState().sessions,
  hydrate: () => set({ sessions: readState().sessions }),
  record: (input) => {
    const session: FocusSession = {
      id: createId("session"),
      taskId: input.taskId,
      mode: input.mode,
      plannedDuration: input.plannedDuration,
      actualDuration: input.actualDuration,
      startedAt: input.startedAt,
      endedAt: nowIso(),
      status: input.status,
    };
    set((state) => {
      const sessions = [session, ...state.sessions];
      persist(sessions);
      return { sessions };
    });
    return session;
  },
  replaceAll: (sessions) => {
    persist(sessions);
    set({ sessions });
  },
  clearAll: () => {
    persist([]);
    set({ sessions: [] });
  },
}));

function persist(sessions: FocusSession[]) {
  const state = readState();
  writeState({ ...state, sessions });
}
