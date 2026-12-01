import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import { Clock, CheckCircle2, Flame, Calendar } from "lucide-react";
import { Header } from "@/components/Header";
import { Card, CardHeader } from "@/components/Card";
import { StatCard } from "@/components/StatCard";
import { EmptyState } from "@/components/EmptyState";
import { Heatmap } from "@/components/Heatmap";
import { StreakCard } from "@/components/StreakCard";
import { useWeeklyStats } from "@/hooks/useStats";
import { useSettingsStore } from "@/store/settingsStore";
import { useSessionStore } from "@/store/sessionStore";
import { useTaskStore } from "@/store/taskStore";
import { formatDuration } from "@/utils/format";
import { lastSevenDayKeys, weekdayLabel } from "@/utils/date";
import styles from "./Analytics.module.css";

export function AnalyticsPage() {
  const weekly = useWeeklyStats();
  const sessions = useSessionStore((s) => s.sessions);
  const tasks = useTaskStore((s) => s.tasks);
  const focusDuration = useSettingsStore((s) => s.focusDuration);

  const chartData = useMemo(() => {
    const keys = lastSevenDayKeys();
    return keys.map((key) => {
      const date = new Date(key);
      const day = weekly.days.find((d) => d.dateKey === key);
      return {
        key,
        label: weekdayLabel(date),
        minutes: day?.focusMinutes ?? 0,
        sessions: day?.focusSessions ?? 0,
        completed: day?.completedTasks ?? 0,
      };
    });
  }, [weekly]);

  const totalTasks = tasks.length;
  const completedTasksAllTime = tasks.filter((t) => t.status === "completed").length;
  const completionRateAllTime =
    totalTasks > 0 ? Math.round((completedTasksAllTime / totalTasks) * 100) : 0;
  const totalFocusSessionsAllTime = sessions.filter((s) => s.mode === "focus" && s.status === "completed").length;
  const totalFocusSecondsAllTime = sessions.filter((s) => s.mode === "focus" && s.status === "completed").reduce((acc, s) => acc + s.actualDuration, 0);
  const hasData = weekly.totalFocusMinutes > 0 || weekly.totalCompletedTasks > 0;
  const maxMinutes = Math.max(...chartData.map((d) => d.minutes), 1);

  return (
    <>
      <Header title="Analytics" subtitle="Insights from your real work — never synthetic." onMenuClick={() => {}} />
      <div className={styles.content}>
        <section className={styles.statsGrid}>
          <StatCard label="Focus this week" value={formatDuration(weekly.totalFocusMinutes * 60)} icon={<Clock size={16} />} tone="accent" hint={`${weekly.totalFocusSessions} session${weekly.totalFocusSessions === 1 ? "" : "s"}`} />
          <StatCard label="Tasks completed" value={weekly.totalCompletedTasks} icon={<CheckCircle2 size={16} />} tone="success" hint="Over the last 7 days" />
          <StatCard label="All-time focus" value={formatDuration(totalFocusSecondsAllTime)} icon={<Flame size={16} />} tone="warning" hint={`${totalFocusSessionsAllTime} sessions total`} />
          <StatCard label="Completion rate" value={`${completionRateAllTime}%`} icon={<Calendar size={16} />} tone="accent" hint={`${completedTasksAllTime}/${totalTasks} tasks ever`} />
        </section>
        <Card>
          <CardHeader title="Daily focus minutes" subtitle={`Last 7 days · one Pomodoro ≈ ${formatDuration(focusDuration)}`} />
          {hasData ? (
            <div className={styles.chartWrap}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--text-subtle)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-subtle)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: "var(--surface-2)" }} contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, color: "var(--text)" }} labelStyle={{ color: "var(--text-muted)" }} formatter={(value) => [`${value}m`, "Focus"] as [string, string]} />
                  <Bar dataKey="minutes" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {chartData.map((entry) => (<Cell key={entry.key} fill={entry.minutes === maxMinutes ? "var(--accent)" : "var(--accent-soft)"} stroke={entry.minutes === maxMinutes ? "var(--accent)" : "transparent"} />))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState icon={<Clock size={22} />} title="No focus sessions yet" description="Complete your first Pomodoro session and your daily focus chart will appear here." />
          )}
        </Card>
        <Card>
          <CardHeader title="Focus heatmap" subtitle="Your focus activity over the past year" />
          <Heatmap sessions={sessions} weeks={52} />
        </Card>
        <section className={styles.grid}>
          <StreakCard />
          <Card padded={false}>
            <CardHeader title="Weekly breakdown" subtitle="Per-day focus and task totals" />
            <div className={styles.table}>
              <div className={`${styles.tableRow} ${styles.tableHead}`}><span>Day</span><span>Focus</span><span>Sessions</span><span>Tasks</span></div>
              {chartData.map((row) => (<div key={row.key} className={styles.tableRow}><span>{row.label}</span><span>{row.minutes > 0 ? `${row.minutes}m` : "—"}</span><span>{row.sessions > 0 ? row.sessions : "—"}</span><span>{row.completed > 0 ? row.completed : "—"}</span></div>))}
            </div>
          </Card>
          <Card>
            <CardHeader title="Highlights" subtitle="Your best day this week" />
            {weekly.mostProductiveDay ? (
              <div className={styles.highlight}>
                <p className={styles.highlightBig}>{formatDuration(weekly.mostProductiveDay.focusMinutes * 60)}</p>
                <p className={styles.highlightLabel}>on {weekdayLabel(new Date(weekly.mostProductiveDay.dateKey))}</p>
                <p className={styles.highlightSub}>{weekly.mostProductiveDay.focusSessions} session{weekly.mostProductiveDay.focusSessions === 1 ? "" : "s"} · {weekly.mostProductiveDay.completedTasks} task{weekly.mostProductiveDay.completedTasks === 1 ? "" : "s"} completed</p>
              </div>
            ) : (<EmptyState icon={<Flame size={22} />} title="Nothing to highlight yet" description="Your most productive day will be showcased here once you log some focus time." />)}
          </Card>
        </section>
      </div>
    </>
  );
}
