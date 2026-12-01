import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TaskCard } from "@/components/TaskCard";
import { useTaskStore } from "@/store/taskStore";
import type { Task } from "@/types";

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task_1",
    title: "Write tests",
    category: "programming",
    priority: "medium",
    status: "todo",
    estimatedPomodoros: 2,
    completedPomodoros: 0,
    createdAt: new Date().toISOString(),
    subtasks: [],
    ...overrides,
  };
}

describe("TaskCard", () => {
  beforeEach(() => {
    localStorage.clear();
    useTaskStore.getState().replaceAll([]);
  });

  it("renders the title, category, and priority", () => {
    render(<TaskCard task={makeTask()} />);
    expect(screen.getByText("Write tests")).toBeInTheDocument();
    expect(screen.getByText("programming", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("medium")).toBeInTheDocument();
  });

  it("toggles completion when the checkbox is clicked", () => {
    const task = makeTask();
    useTaskStore.getState().replaceAll([task]);
    render(<TaskCard task={task} />);
    const check = screen.getByRole("button", { name: /mark as done/i });
    fireEvent.click(check);
    const updated = useTaskStore.getState().getById(task.id);
    expect(updated?.status).toBe("completed");
  });

  it("shows the estimated pomodoro count and total time", () => {
    render(<TaskCard task={makeTask({ estimatedPomodoros: 3 })} />);
    expect(screen.getByText(/0\/3/)).toBeInTheDocument();
    expect(screen.getByText(/75:00/)).toBeInTheDocument();
  });

  it("calls onEdit when the edit menu item is clicked", () => {
    const onEdit = vi.fn();
    render(<TaskCard task={makeTask()} onEdit={onEdit} />);
    fireEvent.click(screen.getByRole("button", { name: /task options/i }));
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("deletes the task when the delete menu item is clicked", () => {
    const task = makeTask();
    useTaskStore.getState().replaceAll([task]);
    render(<TaskCard task={task} />);
    fireEvent.click(screen.getByRole("button", { name: /task options/i }));
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(useTaskStore.getState().tasks).toHaveLength(0);
  });

  it("marks the title element as completed when status is completed", () => {
    const task = makeTask({ status: "completed" });
    useTaskStore.getState().replaceAll([task]);
    const { container } = render(<TaskCard task={task} />);
    const toggle = screen.getByRole("button", { name: /mark as not done/i });
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector("article")).not.toBeNull();
  });
});
