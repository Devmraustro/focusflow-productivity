import { create } from "zustand";
import type { Task, TaskDraft, TaskPriority, TaskStatus } from "@/types";
import { readState, writeState } from "@/services/storage";
import { createId } from "@/utils/id";
import { nowIso } from "@/utils/now";

interface TaskStore {
  tasks: Task[];
  hydrate: () => void;
  createTask: (draft: TaskDraft) => Task;
  updateTask: (id: string, patch: Partial<TaskDraft>) => void;
  deleteTask: (id: string) => void;
  setStatus: (id: string, status: TaskStatus) => void;
  setPriority: (id: string, priority: TaskPriority) => void;
  incrementPomodoro: (id: string) => void;
  getById: (id: string) => Task | undefined;
  replaceAll: (tasks: Task[]) => void;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: readState().tasks,
  hydrate: () => set({ tasks: readState().tasks }),
  createTask: (draft) => {
    const task: Task = {
      id: createId("task"),
      title: draft.title.trim(),
      description: draft.description?.trim() || undefined,
      category: draft.category,
      priority: draft.priority,
      status: "todo",
      dueDate: draft.dueDate || undefined,
      estimatedPomodoros: Math.max(0, Math.floor(draft.estimatedPomodoros)),
      completedPomodoros: 0,
      createdAt: nowIso(),
    };
    set((state) => {
      const tasks = [task, ...state.tasks];
      persist(tasks, get);
      return { tasks };
    });
    return task;
  },
  updateTask: (id, patch) => {
    set((state) => {
      const tasks = state.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              ...patch,
              title: patch.title !== undefined ? patch.title.trim() : t.title,
              description:
                patch.description !== undefined
                  ? patch.description.trim() || undefined
                  : t.description,
              estimatedPomodoros:
                patch.estimatedPomodoros !== undefined
                  ? Math.max(0, Math.floor(patch.estimatedPomodoros))
                  : t.estimatedPomodoros,
            }
          : t,
      );
      persist(tasks, get);
      return { tasks };
    });
  },
  deleteTask: (id) => {
    set((state) => {
      const tasks = state.tasks.filter((t) => t.id !== id);
      persist(tasks, get);
      return { tasks };
    });
  },
  setStatus: (id, status) => {
    set((state) => {
      const tasks = state.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              completedAt: status === "completed" ? nowIso() : undefined,
            }
          : t,
      );
      persist(tasks, get);
      return { tasks };
    });
  },
  setPriority: (id, priority) => {
    set((state) => {
      const tasks = state.tasks.map((t) =>
        t.id === id ? { ...t, priority } : t,
      );
      persist(tasks, get);
      return { tasks };
    });
  },
  incrementPomodoro: (id) => {
    set((state) => {
      const tasks = state.tasks.map((t) =>
        t.id === id
          ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
          : t,
      );
      persist(tasks, get);
      return { tasks };
    });
  },
  getById: (id) => get().tasks.find((t) => t.id === id),
  replaceAll: (tasks) => {
    persist(tasks, get);
    set({ tasks });
  },
}));

function persist(tasks: Task[], get: () => TaskStore) {
  void get;
  const state = readState();
  writeState({ ...state, tasks });
}
