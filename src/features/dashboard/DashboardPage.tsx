import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Flame,
  ListTodo,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/StatCard";
import { Card, CardHeader } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { StreakCard } from "@/components/StreakCard";
import { useTaskStore } from "@/store/taskStore";
import { useTodayStats } from "@/hooks/useStats";
import { useGoalStore } from "@/store/goalStore";
import { useSettingsStore } from "@/store/settingsStore";
import { formatDuration } from "@/utils/format";
import styles from "./Dashboard.module.css";

export function DashboardPage() {
  const tasks = useTaskStore((s) => s.tasks);
  const todayStats = useTodayStats();
  const todayGoal = useGoalStore((s) => s.goals.find((g) => g.date === todayKeyLocal()));
  const focusDuration = useSettingsStore((s) => s.focusDuration);

  const today = new Date();
  const dateLabel = today.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const todaysTasks = tasks.filter((t) => {
    if (t.status === "completed") return false;
    if (!t.dueDate) return true;
    const due = new Date(t.dueDate);
    return (
      due.getFullYear() === today.getFullYear() &&
      due.getMonth() === today.getMonth() &&
      due.getDate() === today.getDate()
    );
  });

  const highPriorityToday = todaysTasks.filter((t) => t.priority === "high");
  const focusList = highPriorityToday.length > 0 ? highPriorityToday : todaysTasks.slice(0, 4);

  const completedToday = tasks.filter(
    (t) =>
      t.status === "completed" &&
      t.completedAt &&
      new Date(t.completedAt).toDateString() === today.toDateString(),
  ).length;

  const totalToday = todaysTasks.length + completedToday;
  const completionRate = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

  const goalFocusMinutes = todayGoal?.targetFocusMinutes ?? Math.round((focusDuration / 60) * 4);
  const goalTasks = todayGoal?.targetCompletedTasks ?? 4;
  const focusProgress =
    goalFocusMinutes > 0 ? Math.min(100, Math.round((todayStats.focusMinutes / goalFocusMinutes) * 100)) : 0;
  const taskProgress =
    goalTasks > 0 ? Math.min(100, Math.round((completedToday / goalTasks) * 100)) : 0;

  return (
    <>
      <Header
        title="Your daily overview"
        subtitle={dateLabel}
        onMenuClick={() => {}}
        right={
          <Link to="/focus">
            <Button variant="primary" icon={<Flame size={16} />}>
              Start focus
            </Button>
          </Link>
        }
      />

      <div className={styles.content}>
        <section className={styles.statsGrid}>
          <StatCard
            label="Completed today"
            value={`${completedToday}/${totalToday}`}
            icon={<CheckCircle2 size={16} />}
            tone="success"
            hint={`${completionRate}% completion rate`}
          />
          <StatCard
            label="Focus time"
            value={formatDuration(todayStats.focusSeconds)}
            icon={<Clock size={16} />}
            tone="accent"
            hint={`${todayStats.focusSessions} session${todayStats.focusSessions === 1 ? "" : "s"}`}
          />
          <StatCard
            label="Open tasks"
            value={todaysTasks.length}
            icon={<ListTodo size={16} />}
            tone="warning"
            hint={highPriorityToday.length > 0 ? `${highPriorityToday.length} high priority` : "All clear"}
          />
          <StatCard
            label="Daily completion"
            value={`${completionRate}%`}
            icon={<TrendingUp size={16} />}
            tone="accent"
            hint="Of today's tasks"
          />
        </section>

        <section className={styles.grid}>
          <StreakCard />
          <Card>
            <CardHeader title="Daily goal progress" subtitle="Stay on track with today's targets" />
            <div className={styles.goalBlock}>
              <ProgressBar
                label={`Focus minutes · ${todayStats.focusMinutes}/${goalFocusMinutes}m`}
                value={todayStats.focusMinutes}
                max={goalFocusMinutes}
                tone="accent"
                showValue
              />
              <ProgressBar
                label={`Tasks completed · ${completedToday}/${goalTasks}`}
                value={completedToday}
                max={goalTasks}
                tone="success"
                showValue
                className={styles.goalGap}
              />
              {(!todayGoal || focusProgress < 100 || taskProgress < 100) && (
                <Link to="/goals" className={styles.goalLink}>
                  Adjust today's goal <ArrowRight size={14} />
                </Link>
              )}
            </div>
          </Card>

          <Card padded={false}>
            <CardHeader
              title="Priority focus"
              subtitle="What to work on next"
              action={
                <Link to="/tasks">
                  <Button variant="ghost" size="sm">
                    View all
                  </Button>
                </Link>
              }
            />
            <div className={styles.taskList}>
              {focusList.length === 0 ? (
                <EmptyState
                  icon={<ListTodo size={22} />}
                  title="No tasks for today"
                  description="Add tasks and pick due dates to see your priority list here."
                  action={
                    <Link to="/tasks">
                      <Button variant="secondary" size="sm">
                        Add a task
                      </Button>
                    </Link>
                  }
                />
              ) : (
                focusList.map((task) => (
                  <div key={task.id} className={styles.taskItem}>
                    <TaskCard task={task} compact />
                  </div>
                ))
              )}
            </div>
          </Card>
        </section>
      </div>
    </>
  );
}

function todayKeyLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}
