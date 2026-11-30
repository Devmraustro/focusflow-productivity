import { useMemo, useState } from "react";
import { ListTodo, Plus, Search, Inbox } from "lucide-react";
import { Header } from "@/components/Header";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/Input";
import { TaskCard } from "@/components/TaskCard";
import { EmptyState } from "@/components/EmptyState";
import { TaskFormModal } from "./TaskFormModal";
import { useTaskStore } from "@/store/taskStore";
import type { Task, TaskStatus } from "@/types";
import styles from "./Tasks.module.css";

type FilterStatus = "all" | TaskStatus;
type FilterPriority = "all" | "low" | "medium" | "high";

export function TasksPage() {
  const tasks = useTaskStore((s) => s.tasks);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (statusFilter !== "all" && t.status !== statusFilter) return false;
        if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
        if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
        if (q) {
          const hay = `${t.title} ${t.description ?? ""} ${t.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const order: Record<TaskStatus, number> = { "todo": 0, "in-progress": 1, "completed": 2 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        const pOrder = { high: 0, medium: 1, low: 2 } as const;
        if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority];
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tasks, search, statusFilter, priorityFilter, categoryFilter]);

  const counts = useMemo(() => {
    const open = tasks.filter((t) => t.status !== "completed").length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    return { open, completed, total: tasks.length };
  }, [tasks]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setFormOpen(true);
  };

  return (
    <>
      <Header
        title="Tasks"
        subtitle={`${counts.open} open · ${counts.completed} completed · ${counts.total} total`}
        onMenuClick={() => {}}
        right={
          <Button variant="primary" icon={<Plus size={16} />} onClick={openCreate}>
            New task
          </Button>
        }
      />

      <div className={styles.content}>
        <Card className={styles.filtersCard}>
          <div className={styles.filters}>
            <div className={styles.search}>
              <Search size={16} className={styles.searchIcon} />
              <Input
                placeholder="Search tasks…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search tasks"
                className={styles.searchInput}
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
              aria-label="Filter by status"
            >
              <option value="all">All status</option>
              <option value="todo">To do</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </Select>
            <Select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as FilterPriority)}
              aria-label="Filter by priority"
            >
              <option value="all">All priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              <option value="study">Study</option>
              <option value="programming">Programming</option>
              <option value="personal">Personal</option>
              <option value="business">Business</option>
              <option value="health">Health</option>
            </Select>
          </div>
        </Card>

        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon={tasks.length === 0 ? <Inbox size={22} /> : <ListTodo size={22} />}
              title={tasks.length === 0 ? "Nothing here yet" : "No matches"}
              description={
                tasks.length === 0
                  ? "Create your first task to start organizing your day."
                  : "Try adjusting your filters or search terms."
              }
              action={
                tasks.length === 0 ? (
                  <Button variant="primary" icon={<Plus size={16} />} onClick={openCreate}>
                    New task
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          <div className={styles.taskList}>
            {filtered.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={openEdit} />
            ))}
          </div>
        )}
      </div>

      <TaskFormModal open={formOpen} task={editing} onClose={() => setFormOpen(false)} />
    </>
  );
}
