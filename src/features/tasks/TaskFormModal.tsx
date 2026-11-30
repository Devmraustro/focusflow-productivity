import { useEffect, useState } from "react";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/Button";
import { Field, Input, Select, Textarea } from "@/components/Input";
import { useTaskStore } from "@/store/taskStore";
import { toast } from "@/components/Toast";
import type { Task, TaskCategory, TaskDraft, TaskPriority } from "@/types";
import styles from "./TaskFormModal.module.css";

interface TaskFormModalProps {
  open: boolean;
  task: Task | null;
  onClose: () => void;
}

const EMPTY_DRAFT: TaskDraft = {
  title: "",
  description: "",
  category: "programming",
  priority: "medium",
  dueDate: "",
  estimatedPomodoros: 1,
};

export function TaskFormModal({ open, task, onClose }: TaskFormModalProps) {
  const createTask = useTaskStore((s) => s.createTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const [draft, setDraft] = useState<TaskDraft>(EMPTY_DRAFT);
  const [titleTouched, setTitleTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (task) {
      setDraft({
        title: task.title,
        description: task.description ?? "",
        category: task.category,
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        estimatedPomodoros: task.estimatedPomodoros,
      });
    } else {
      setDraft(EMPTY_DRAFT);
    }
    setTitleTouched(false);
  }, [open, task]);

  const titleEmpty = draft.title.trim().length === 0;
  const showTitleError = titleTouched && titleEmpty;

  const submit = () => {
    if (titleEmpty) {
      setTitleTouched(true);
      return;
    }
    if (task) {
      updateTask(task.id, draft);
      toast("success", "Task updated.");
    } else {
      createTask(draft);
      toast("success", "Task created.");
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      title={task ? "Edit task" : "New task"}
      subtitle={task ? "Update the details below" : "What do you want to get done?"}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            {task ? "Save changes" : "Create task"}
          </Button>
        </>
      }
    >
      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Field label="Title" hint={showTitleError ? "Title is required" : undefined}>
          <Input
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            placeholder="e.g. Finish chapter 4 of the React book"
            autoFocus
            aria-invalid={showTitleError}
            onBlur={() => setTitleTouched(true)}
          />
        </Field>

        <Field label="Description (optional)">
          <Textarea
            value={draft.description}
            onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
            placeholder="Add notes, links, or sub-steps…"
            rows={3}
          />
        </Field>

        <div className={styles.row}>
          <Field label="Category">
            <Select
              value={draft.category}
              onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value as TaskCategory }))}
            >
              <option value="study">Study</option>
              <option value="programming">Programming</option>
              <option value="personal">Personal</option>
              <option value="business">Business</option>
              <option value="health">Health</option>
            </Select>
          </Field>

          <Field label="Priority">
            <Select
              value={draft.priority}
              onChange={(e) => setDraft((d) => ({ ...d, priority: e.target.value as TaskPriority }))}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </Field>
        </div>

        <div className={styles.row}>
          <Field label="Due date (optional)">
            <Input
              type="date"
              value={draft.dueDate}
              onChange={(e) => setDraft((d) => ({ ...d, dueDate: e.target.value }))}
            />
          </Field>

          <Field label="Estimated pomodoros" hint="How many 25-min sessions?">
            <Input
              type="number"
              min={0}
              max={20}
              value={draft.estimatedPomodoros}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  estimatedPomodoros: Number(e.target.value) || 0,
                }))
              }
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
