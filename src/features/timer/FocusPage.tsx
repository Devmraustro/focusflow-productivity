import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, RotateCcw, SkipForward, Link2, X } from "lucide-react";
import { Header } from "@/components/Header";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Badge } from "@/components/Badge";
import { useTimerStore } from "@/store/timerStore";
import { useTaskStore } from "@/store/taskStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useTodayStats } from "@/hooks/useStats";
import { useTimerTick } from "@/hooks/useTimerTick";
import { formatClock, formatDuration } from "@/utils/format";
import { playChime } from "@/utils/sound";
import styles from "./Focus.module.css";

const MODE_LABELS = {
  focus: "Focus",
  "short-break": "Short break",
  "long-break": "Long break",
} as const;

const MODE_TONES = {
  focus: "focus",
  "short-break": "break",
  "long-break": "longBreak",
} as const;

export function FocusPage() {
  const timer = useTimerStore();
  const settings = useSettingsStore();
  const tasks = useTaskStore((s) => s.tasks);
  const todayStats = useTodayStats();
  const remaining = useTimerTick();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [lastFinishedMode, setLastFinishedMode] = useState<string | null>(null);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === timer.activeTaskId) ?? null,
    [tasks, timer.activeTaskId],
  );

  useEffect(() => {
    if (timer.runtime !== "finished") return;
    if (settings.soundEnabled) {
      void playChime();
    }
    setLastFinishedMode(MODE_LABELS[timer.mode]);
    const shouldAutoStart =
      timer.mode === "focus"
        ? settings.autoStartPomodoros
        : settings.autoStartBreaks;
    if (shouldAutoStart) {
      const id = window.setTimeout(() => {
        useTimerStore.getState().start();
      }, 800);
      return () => window.clearTimeout(id);
    }
  }, [timer.runtime, timer.mode, settings]);

  const totalSeconds = useMemo(() => {
    if (timer.mode === "focus") return settings.focusDuration;
    if (timer.mode === "short-break") return settings.shortBreakDuration;
    return settings.longBreakDuration;
  }, [timer.mode, settings]);

  const progress = totalSeconds > 0 ? 1 - remaining / totalSeconds : 0;
  const circumference = 2 * Math.PI * 130;
  const dashOffset = circumference * (1 - progress);

  const remainingLabel = formatClock(remaining);
  const totalLabel = formatClock(totalSeconds);

  return (
    <>
      <Header
        title="Focus session"
        subtitle={MODE_LABELS[timer.mode]}
        onMenuClick={() => {}}
        right={
          <Link to="/tasks">
            <Button variant="ghost" size="sm">
              Back to tasks
            </Button>
          </Link>
        }
      />

      <div className={styles.content}>
        <div className={styles.layout}>
          <Card className={styles.timerCard}>
            <div className={styles.modeRow}>
              {(["focus", "short-break", "long-break"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`${styles.modeChip} ${
                    timer.mode === m ? styles[MODE_TONES[m]] : ""
                  } ${timer.mode === m ? styles.modeActive : ""}`}
                  onClick={() => timer.setMode(m)}
                  disabled={timer.runtime === "running"}
                >
                  {MODE_LABELS[m]}
                </button>
              ))}
            </div>

            <div className={styles.dial}>
              <svg viewBox="0 0 280 280" className={styles.dialSvg}>
                <circle cx="140" cy="140" r="130" fill="none" stroke="var(--surface-2)" strokeWidth="6" />
                <circle cx="140" cy="140" r="130" fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset} transform="rotate(-90 140 140)" className={styles.dialProgress} />
              </svg>
              <div className={styles.dialText}>
                <p className={styles.remaining}>{remainingLabel}</p>
                <p className={styles.total}>/ {totalLabel}</p>
              </div>
            </div>

            <div className={styles.controls}>
              {timer.runtime === "running" ? (
                <Button variant="primary" size="lg" icon={<Pause size={18} />} onClick={timer.pause}>Pause</Button>
              ) : (
                <Button variant="primary" size="lg" icon={<Play size={18} />} onClick={timer.start}>{timer.runtime === "paused" ? "Resume" : "Start"}</Button>
              )}
              <Button variant="secondary" size="lg" icon={<RotateCcw size={18} />} onClick={timer.reset} aria-label="Reset timer">Reset</Button>
              <Button variant="ghost" size="lg" icon={<SkipForward size={18} />} onClick={timer.skip} aria-label="Skip to next session">Skip</Button>
            </div>
          </Card>

          <div className={styles.side}>
            <Card>
              <div className={styles.taskHeader}>
                <h3 className={styles.sectionTitle}>Linked task</h3>
                {activeTask && (
                  <button type="button" className={styles.unlink} onClick={() => timer.setActiveTask(null)} aria-label="Unlink task" title="Unlink task"><X size={14} /></button>
                )}
              </div>
              {activeTask ? (
                <div className={styles.linkedTask}>
                  <div className={styles.linkedHeader}>
                    <p className={styles.linkedTitle}>{activeTask.title}</p>
                    <div className={styles.linkedMeta}>
                      <Badge tone="neutral">{activeTask.category}</Badge>
                      <Badge tone={activeTask.priority}>{activeTask.priority}</Badge>
                    </div>
                  </div>
                  <p className={styles.linkedProgress}>{activeTask.completedPomodoros} / {activeTask.estimatedPomodoros} pomodoros done</p>
                </div>
              ) : (
                <div className={styles.linkPicker}>
                  <p className={styles.linkHint}>Optionally link this focus session to a task so the time is logged against it.</p>
                  <Button variant="subtle" size="sm" icon={<Link2 size={14} />} onClick={() => setPickerOpen((v) => !v)}>{pickerOpen ? "Hide list" : "Pick a task"}</Button>
                  {pickerOpen && (
                    <ul className={styles.taskPicker}>
                      {tasks.filter((t) => t.status !== "completed").slice(0, 8).map((t) => (
                        <li key={t.id}><button type="button" className={styles.taskPickerItem} onClick={() => { timer.setActiveTask(t.id); setPickerOpen(false); }}><span>{t.title}</span><Badge tone={t.priority}>{t.priority}</Badge></button></li>
                      ))}
                      {tasks.filter((t) => t.status !== "completed").length === 0 && (<li className={styles.emptyPick}><Link to="/tasks">No open tasks — add one first.</Link></li>)}
                    </ul>
                  )}
                </div>
              )}
            </Card>

            <Card>
              <h3 className={styles.sectionTitle}>Today so far</h3>
              <div className={styles.todayRow}>
                <div><p className={styles.todayValue}>{formatDuration(todayStats.focusSeconds)}</p><p className={styles.todayLabel}>Focus time</p></div>
                <div><p className={styles.todayValue}>{todayStats.focusSessions}</p><p className={styles.todayLabel}>Sessions</p></div>
              </div>
              <p className={styles.cycleInfo}>Cycle position: <strong>{(timer.focusCycleIndex % settings.longBreakInterval) + 1}</strong> of <strong>{settings.longBreakInterval}</strong> before a long break.</p>
            </Card>

            {lastFinishedMode && (
              <Card className={styles.finishedCard}>
                <p className={styles.finishedLabel}>Session complete</p>
                <p className={styles.finishedText}>{lastFinishedMode} session recorded. {timer.mode === "focus" ? "Take a breather." : "Ready for another focus block?"}</p>
                <Button variant="primary" size="sm" onClick={() => setLastFinishedMode(null)}>Dismiss</Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
