import { useMemo, useState } from "react";
import { Target, Flame, ListTodo, Save } from "lucide-react";
import { Header } from "@/components/Header";
import { Card, CardHeader } from "@/components/Card";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/Button";
import { Field, Input } from "@/components/Input";
import { ProgressBar } from "@/components/ProgressBar";
import { useGoalStore } from "@/store/goalStore";
import { useTodayStats } from "@/hooks/useStats";
import { useSettingsStore } from "@/store/settingsStore";
import { useTaskStore } from "@/store/taskStore";
import { todayKey, weekdayLabel, shortDate } from "@/utils/date";
import { formatDuration } from "@/utils/format";
import { toast } from "@/components/Toast";
import styles from "./Goals.module.css";

export function GoalsPage() {
  const goalStore = useGoalStore();
  const settings = useSettingsStore();
  const todayStats = useTodayStats();
  const tasks = useTaskStore((s) => s.tasks);

  const today = todayKey();
  const existing = goalStore.goals.find((g) => g.date === today);

  const [focusMinutes, setFocusMinutes] = useState<number>(
    existing?.targetFocusMinutes ?? Math.round((settings.focusDuration / 60) * 4),
  );
  const [completedTasks, setCompletedTasks] = useState<number>(
    existing?.targetCompletedTasks ?? 4,
  );

  const completedToday = tasks.filter(
    (t) =>
      t.status === "completed" &&
      t.completedAt &&
      new Date(t.completedAt).toDateString() === new Date().toDateString(),
  ).length;

  const todayGoal = useMemo(
    () => goalStore.goals.find((g) => g.date === today),
    [goalStore.goals, today],
  );

  const focusTarget = todayGoal?.targetFocusMinutes ?? focusMinutes;
  const taskTarget = todayGoal?.targetCompletedTasks ?? completedTasks;

  const focusProgress =
    focusTarget > 0 ? Math.min(100, Math.round((todayStats.focusMinutes / focusTarget) * 100)) : 0;
  const taskProgress =
    taskTarget > 0 ? Math.min(100, Math.round((completedToday / taskTarget) * 100)) : 0;

  const save = () => {
    goalStore.setForToday({
      date: today,
      targetFocusMinutes: focusMinutes,
      targetCompletedTasks: completedTasks,
    });
    toast("success", "Today's goal saved.");
  };

  const dateObj = new Date();

  return (
    <>
      <Header
        title="Daily goals"
        subtitle={`${weekdayLabel(dateObj)}, ${shortDate(dateObj)}`}
        onMenuClick={() => {}}
      />

      <div className={styles.content}>
        <section className={styles.statsGrid}>
          <StatCard
            label="Focus so far"
            value={formatDuration(todayStats.focusSeconds)}
            icon={<Flame size={16} />}
            tone="accent"
            hint={`Goal: ${focusTarget}m`}
          />
          <StatCard
            label="Tasks done"
            value={completedToday}
            icon={<ListTodo size={16} />}
            tone="success"
            hint={`Goal: ${taskTarget}`}
          />
          <StatCard
            label="Focus progress"
            value={`${focusProgress}%`}
            icon={<Target size={16} />}
            tone="accent"
          />
          <StatCard
            label="Task progress"
            value={`${taskProgress}%`}
            icon={<Target size={16} />}
            tone="success"
          />
        </section>

        <div className={styles.grid}>
          <Card>
            <CardHeader
              title="Set today's target"
              subtitle="Pick numbers that feel achievable today — you can always adjust."
            />
            <div className={styles.form}>
              <Field
                label="Target focus minutes"
                hint={`One Pomodoro is ${Math.round(settings.focusDuration / 60)} minutes`}
              >
                <Input
                  type="number"
                  min={0}
                  max={600}
                  value={focusMinutes}
                  onChange={(e) => setFocusMinutes(Number(e.target.value) || 0)}
                />
              </Field>
              <Field label="Target tasks completed" hint="Count only what you'll actually finish">
                <Input
                  type="number"
                  min={0}
                  max={50}
                  value={completedTasks}
                  onChange={(e) => setCompletedTasks(Number(e.target.value) || 0)}
                />
              </Field>
              <div className={styles.formActions}>
                <Button variant="primary" icon={<Save size={16} />} onClick={save}>
                  Save goal
                </Button>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Live progress" subtitle="Updates as you complete sessions and tasks" />
            <div className={styles.progressList}>
              <div className={styles.progressItem}>
                <div className={styles.progressHead}>
                  <span>Focus minutes</span>
                  <strong>
                    {todayStats.focusMinutes} / {focusTarget}m
                  </strong>
                </div>
                <ProgressBar value={todayStats.focusMinutes} max={focusTarget} tone="accent" />
              </div>
              <div className={styles.progressItem}>
                <div className={styles.progressHead}>
                  <span>Tasks completed</span>
                  <strong>
                    {completedToday} / {taskTarget}
                  </strong>
                </div>
                <ProgressBar value={completedToday} max={taskTarget} tone="success" />
              </div>
              {focusProgress >= 100 && taskProgress >= 100 && (
                <div className={styles.celebrate}>
                  Both targets hit. Nice work — call it a day or push further.
                </div>
              )}
            </div>
          </Card>
        </div>

        {goalStore.goals.length > 1 && (
          <Card padded={false}>
            <CardHeader title="Recent goals" subtitle="Past days you set a target for" />
            <div className={styles.history}>
              {goalStore.goals
                .filter((g) => g.date !== today)
                .slice(0, 10)
                .map((g) => {
                  const d = new Date(g.date);
                  return (
                    <div key={g.id} className={styles.historyRow}>
                      <div>
                        <p className={styles.historyDay}>{weekdayLabel(d)}</p>
                        <p className={styles.historyDate}>{shortDate(d)}</p>
                      </div>
                      <div className={styles.historyTargets}>
                        <span>{g.targetFocusMinutes}m focus</span>
                        <span>{g.targetCompletedTasks} tasks</span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
