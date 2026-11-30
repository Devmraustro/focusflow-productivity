import { Check, Clock, MoreVertical, Pencil, Trash2, Play } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";
import { Badge } from "@/components/Badge";
import type { Task } from "@/types";
import { useTaskStore } from "@/store/taskStore";
import { useTimerStore } from "@/store/timerStore";
import { formatClock } from "@/utils/format";
import styles from "./TaskCard.module.css";

const CATEGORY_LABELS: Record<Task["category"], string> = {
  study: "Study",
  programming: "Programming",
  personal: "Personal",
  business: "Business",
  health: "Health",
};

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onFocus?: (taskId: string) => void;
  compact?: boolean;
}

export function TaskCard({ task, onEdit, onFocus, compact }: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const setStatus = useTaskStore((s) => s.setStatus);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const setActiveTask = useTimerStore((s) => s.setActiveTask);

  const isCompleted = task.status === "completed";
  const dueLabel = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : null;
  const isOverdue = task.dueDate ? new Date(task.dueDate) < new Date() && !isCompleted : false;

  return (
    <article
      className={clsx(styles.card, styles[task.priority], isCompleted && styles.completed)}
    >
      <button
        type="button"
        className={styles.check}
        onClick={() => setStatus(task.id, isCompleted ? "todo" : "completed")}
        aria-label={isCompleted ? "Mark as not done" : "Mark as done"}
        aria-pressed={isCompleted}
      >
        {isCompleted && <Check size={14} strokeWidth={3} />}
      </button>

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h4 className={styles.title}>{task.title}</h4>
          {!compact && (
            <div className={styles.menu}>
              <button
                type="button"
                className={styles.menuButton}
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Task options"
                aria-expanded={menuOpen}
              >
                <MoreVertical size={16} />
              </button>
              {menuOpen && (
                <div className={styles.menuList} role="menu">
                  <button
                    type="button"
                    className={styles.menuItem}
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit?.(task);
                    }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  {onFocus && task.status !== "completed" && (
                    <button
                      type="button"
                      className={styles.menuItem}
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveTask(task.id);
                        onFocus(task.id);
                      }}
                    >
                      <Play size={14} /> Focus on this
                    </button>
                  )}
                  <button
                    type="button"
                    className={clsx(styles.menuItem, styles.dangerItem)}
                    onClick={() => {
                      setMenuOpen(false);
                      deleteTask(task.id);
                    }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {task.description && !compact && <p className={styles.desc}>{task.description}</p>}

        <div className={styles.meta}>
          <Badge tone="neutral">{CATEGORY_LABELS[task.category]}</Badge>
          <Badge tone={task.priority}>{task.priority}</Badge>
          {task.status === "in-progress" && <Badge tone="info">in progress</Badge>}
          {task.estimatedPomodoros > 0 && (
            <span className={styles.pomodoroCount}>
              <Clock size={12} />
              {task.completedPomodoros}/{task.estimatedPomodoros} ·{" "}
              {formatClock(task.estimatedPomodoros * 25 * 60)}
            </span>
          )}
          {dueLabel && (
            <span className={clsx(styles.due, isOverdue && styles.overdue)}>Due {dueLabel}</span>
          )}
        </div>
      </div>
    </article>
  );
}
