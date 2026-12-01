import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { TasksPage } from "@/features/tasks/TasksPage";
import { useTaskStore } from "@/store/taskStore";

function renderTasks() {
  return render(
    <MemoryRouter>
      <TasksPage />
    </MemoryRouter>,
  );
}

describe("TasksPage", () => {
  beforeEach(() => {
    localStorage.clear();
    useTaskStore.getState().replaceAll([]);
  });

  it("shows an empty state when there are no tasks", () => {
    renderTasks();
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument();
  });

  it("creates a task through the form modal", async () => {
    const user = userEvent.setup();
    renderTasks();
    const newButtons = screen.getAllByRole("button", { name: /new task/i });
    await user.click(newButtons[0]!);
    expect(screen.getByPlaceholderText(/react book/i)).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText(/react book/i), "Finish homework");
    await user.click(screen.getByRole("button", { name: /create task/i }));
    await waitFor(() => {
      expect(useTaskStore.getState().tasks).toHaveLength(1);
    });
    expect(useTaskStore.getState().tasks[0]?.title).toBe("Finish homework");
  });

  it("filters tasks by search term", async () => {
    useTaskStore.getState().replaceAll([
      { id: "t1", title: "Read book", category: "study", priority: "low", status: "todo", estimatedPomodoros: 1, completedPomodoros: 0, createdAt: new Date().toISOString(), subtasks: [] },
      { id: "t2", title: "Workout", category: "health", priority: "medium", status: "todo", estimatedPomodoros: 1, completedPomodoros: 0, createdAt: new Date().toISOString(), subtasks: [] },
    ]);
    const user = userEvent.setup();
    renderTasks();
    expect(screen.getByText("Read book")).toBeInTheDocument();
    expect(screen.getByText("Workout")).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText(/search tasks/i), "workout");
    expect(screen.queryByText("Read book")).not.toBeInTheDocument();
    expect(screen.getByText("Workout")).toBeInTheDocument();
  });

  it("filters by status", async () => {
    useTaskStore.getState().replaceAll([
      { id: "t1", title: "Open thing", category: "programming", priority: "medium", status: "todo", estimatedPomodoros: 1, completedPomodoros: 0, createdAt: new Date().toISOString(), subtasks: [] },
      { id: "t2", title: "Done thing", category: "programming", priority: "medium", status: "completed", estimatedPomodoros: 1, completedPomodoros: 1, createdAt: new Date().toISOString(), completedAt: new Date().toISOString(), subtasks: [] },
    ]);
    const user = userEvent.setup();
    renderTasks();
    const statusSelect = screen.getByLabelText(/filter by status/i);
    await user.selectOptions(statusSelect, "completed");
    expect(screen.queryByText("Open thing")).not.toBeInTheDocument();
    expect(screen.getByText("Done thing")).toBeInTheDocument();
  });

  it("prevents creating a task with an empty title", async () => {
    const user = userEvent.setup();
    renderTasks();
    const newButtons = screen.getAllByRole("button", { name: /new task/i });
    await user.click(newButtons[0]!);
    await user.click(screen.getByRole("button", { name: /create task/i }));
    expect(screen.getByText(/title is required/i)).toBeInTheDocument();
    expect(useTaskStore.getState().tasks).toHaveLength(0);
  });
});
