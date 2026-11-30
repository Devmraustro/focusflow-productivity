import { create } from "zustand";
import type { Task, TaskDraft, TaskPriority, TaskStatus, Subtask } from "@/types";
import { readState, writeState } from "@/services/storage";
import { createId } from "@/utils/id";
import { nowIso } from "@/utils/now";
import { todayKey } from "@/utils/date";

interface TaskStore {
  tasks: Task[];
  hydrate: () => void;
  createTask: (draft: TaskDraft) => Task;
  updateTask: (id: string, patch: Partial<TaskDraft>) => void;
  deleteTask: (id: string) => void;
  setStatus: (id: string, status: TaskStatus) => void;
  setPriority: (id: string, priority: TaskPriority) => void;
  incrementPomodoro: (id: string) => void;
  addActualMinutes: (id: string, minutes: number) => void;
  addSubtask: (id: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  getById: (id: string) => Task | undefined;
  replaceAll: (tasks: Task[]) => void;
  checkRecurring: () => void;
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
      subtasks: (draft.subtasks ?? []).map((s): Subtask => ({ id: createId("sub"), title: s.title.trim(), done: false })),
      recurring: draft.recurring,
      actualMinutesSpent: 0,
    };
    set((state) => { const tasks = [task, ...state.tasks]; persist(tasks); return { tasks }; });
    return task;
  },
  updateTask: (id, patch) => {
    set((state) => {
      const tasks: Task[] = state.tasks.map((t) => {
        if (t.id !== id) return t;
        const updated: Task = {
          ...t,
          title: patch.title !== undefined ? patch.title.trim() : t.title,
          description: patch.description !== undefined ? patch.description.trim() || undefined : t.description,
          category: patch.category ?? t.category,
          priority: patch.priority ?? t.priority,
          dueDate: patch.dueDate ?? t.dueDate,
          estimatedPomodoros: patch.estimatedPomodoros !== undefined ? Math.max(0, Math.floor(patch.estimatedPomodoros)) : t.estimatedPomodoros,
          recurring: patch.recurring ?? t.recurring,
          subtasks: patch.subtasks ? patch.subtasks.map((s): Subtask => ({ id: createId("sub"), title: s.title.trim(), done: false })) : t.subtasks,
        };
        return updated;
      });
      persist(tasks);
      return { tasks };
    });
  },
  deleteTask: (id) => { set((state) => { const tasks = state.tasks.filter((t) => t.id !== id); persist(tasks); return { tasks }; }); },
  setStatus: (id, status) => { set((state) => { const tasks = state.tasks.map((t) => t.id === id ? { ...t, status, completedAt: status === "completed" ? nowIso() : undefined } : t); persist(tasks); return { tasks }; }); },
  setPriority: (id, priority) => { set((state) => { const tasks = state.tasks.map((t) => t.id === id ? { ...t, priority } : t); persist(tasks); return { tasks }; }); },
  incrementPomodoro: (id) => { set((state) => { const tasks = state.tasks.map((t) => t.id === id ? { ...t, completedPomodoros: t.completedPomodoros + 1 } : t); persist(tasks); return { tasks }; }); },
  addActualMinutes: (id, minutes) => { set((state) => { const tasks = state.tasks.map((t) => t.id === id ? { ...t, actualMinutesSpent: (t.actualMinutesSpent ?? 0) + minutes } : t); persist(tasks); return { tasks }; }); },
  addSubtask: (id, title) => { set((state) => { const tasks = state.tasks.map((t) => { if (t.id !== id) return t; const subtask: Subtask = { id: createId("sub"), title: title.trim(), done: false }; return { ...t, subtasks: [...t.subtasks, subtask] }; }); persist(tasks); return { tasks }; }); },
  toggleSubtask: (taskId, subtaskId) => { set((state) => { const tasks = state.tasks.map((t) => t.id === taskId ? { ...t, subtasks: t.subtasks.map((s) => s.id === subtaskId ? { ...s, done: !s.done } : s) } : t); persist(tasks); return { tasks }; }); },
  deleteSubtask: (taskId, subtaskId) => { set((state) => { const tasks = state.tasks.map((t) => t.id === taskId ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId) } : t); persist(tasks); return { tasks }; }); },
  getById: (id) => get().tasks.find((t) => t.id === id),
  replaceAll: (tasks) => { persist(tasks); set({ tasks }); },
  checkRecurring: () => {
    const state = get();
    const today = todayKey();
    let changed = false;
    const updated = state.tasks.map((t) => {
      if (!t.recurring || t.recurring.pattern === "none") return t;
      if (t.status !== "completed") return t;
      const existingForToday = state.tasks.some((other) => other.title === t.title && other.createdAt.startsWith(today) && other.id !== t.id);
      if (existingForToday) return t;
      const todayDate = new Date(today + "T00:00:00");
      let shouldCreate = false;
      if (t.recurring.pattern === "daily") shouldCreate = true;
      else if (t.recurring.pattern === "weekly") { const days = t.recurring.daysOfWeek ?? []; shouldCreate = days.includes(todayDate.getDay()); }
      else if (t.recurring.pattern === "monthly") shouldCreate = todayDate.getDate() === (t.recurring.dayOfMonth ?? 1);
      if (shouldCreate) {
        changed = true;
        const newTask: Task = { ...t, recurring: undefined, id: createId("task"), status: "todo", completedAt: undefined, completedPomodoros: 0, actualMinutesSpent: 0, subtasks: t.subtasks.map((s): Subtask => ({ ...s, done: false, id: createId("sub") })), createdAt: nowIso() };
        return newTask;
      }
      return t;
    });
    if (changed) { persist(updated); set({ tasks: updated }); }
  },
}));

function persist(tasks: Task[]) {
  const state = readState();
  writeState({ ...state, tasks });
}
