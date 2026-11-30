import { describe, expect, it, beforeEach } from "vitest";
import { useTaskStore } from "@/store/taskStore";
import { readState } from "@/services/storage";
import type { TaskDraft } from "@/types";

const baseDraft: TaskDraft = {
  title: "Ship v1",
  category: "programming",
  priority: "high",
  estimatedPomodoros: 3,
};

describe("taskStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useTaskStore.getState().replaceAll([]);
  });

  it("creates a task with the right defaults", () => {
    const task = useTaskStore.getState().createTask(baseDraft);
    expect(task.id).toBeTruthy();
    expect(task.title).toBe("Ship v1");
    expect(task.status).toBe("todo");
    expect(task.completedPomodoros).toBe(0);
    expect(task.createdAt).toBeTruthy();
  });

  it("persists created tasks to localStorage", () => {
    useTaskStore.getState().createTask(baseDraft);
    expect(readState().tasks).toHaveLength(1);
  });

  it("updates a task without losing other fields", () => {
    const task = useTaskStore.getState().createTask(baseDraft);
    useTaskStore.getState().updateTask(task.id, { title: "Ship v2", priority: "low" });
    const updated = useTaskStore.getState().getById(task.id);
    expect(updated?.title).toBe("Ship v2");
    expect(updated?.priority).toBe("low");
    expect(updated?.category).toBe("programming");
  });

  it("deletes a task", () => {
    const task = useTaskStore.getState().createTask(baseDraft);
    useTaskStore.getState().deleteTask(task.id);
    expect(useTaskStore.getState().tasks).toHaveLength(0);
  });

  it("marks a task as completed and records the completedAt timestamp", () => {
    const task = useTaskStore.getState().createTask(baseDraft);
    useTaskStore.getState().setStatus(task.id, "completed");
    const updated = useTaskStore.getState().getById(task.id);
    expect(updated?.status).toBe("completed");
    expect(updated?.completedAt).toBeTruthy();
  });

  it("reverts a completed task back to todo and clears completedAt", () => {
    const task = useTaskStore.getState().createTask(baseDraft);
    useTaskStore.getState().setStatus(task.id, "completed");
    useTaskStore.getState().setStatus(task.id, "todo");
    const updated = useTaskStore.getState().getById(task.id);
    expect(updated?.status).toBe("todo");
    expect(updated?.completedAt).toBeUndefined();
  });

  it("increments the pomodoro count for a task", () => {
    const task = useTaskStore.getState().createTask(baseDraft);
    useTaskStore.getState().incrementPomodoro(task.id);
    useTaskStore.getState().incrementPomodoro(task.id);
    const updated = useTaskStore.getState().getById(task.id);
    expect(updated?.completedPomodoros).toBe(2);
  });

  it("trims whitespace from the title and description", () => {
    const task = useTaskStore.getState().createTask({
      ...baseDraft,
      title: "  Trim me  ",
      description: "  lots of spaces  ",
    });
    expect(task.title).toBe("Trim me");
    expect(task.description).toBe("lots of spaces");
  });

  it("clamps negative pomodoro estimates to zero", () => {
    const task = useTaskStore.getState().createTask({
      ...baseDraft,
      estimatedPomodoros: -5,
    });
    expect(task.estimatedPomodoros).toBe(0);
  });
});
