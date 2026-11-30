import { useRef, useState } from "react";
import {
  Moon,
  Sun,
  Download,
  Upload,
  Trash2,
  RotateCcw,
  Volume2,
  VolumeX,
  Clock,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { Field, Input, Select } from "@/components/Input";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useSettingsStore } from "@/store/settingsStore";
import { useTaskStore } from "@/store/taskStore";
import { useSessionStore } from "@/store/sessionStore";
import { useGoalStore } from "@/store/goalStore";
import { readState, clearState } from "@/services/storage";
import { serializeBackup, parseBackup, downloadJson } from "@/services/backup";
import { toast } from "@/components/Toast";
import type { Settings } from "@/types";
import styles from "./Settings.module.css";

export function SettingsPage() {
  const settings = useSettingsStore();
  const replaceTasks = useTaskStore((s) => s.replaceAll);
  const replaceSessions = useSessionStore((s) => s.replaceAll);
  const replaceGoals = useGoalStore((s) => s.replaceAll);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const update = (patch: Partial<Settings>) => settings.update(patch);

  const exportBackup = () => {
    const state = readState();
    const json = serializeBackup(state);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJson(`focusflow-backup-${stamp}.json`, json);
    toast("success", "Backup downloaded.");
  };

  const importBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseBackup(text);
      // Replace all stores + persist.
      replaceTasks(parsed.tasks as never);
      replaceSessions(parsed.sessions as never);
      replaceGoals(parsed.goals as never);
      const nextSettings = { ...settings, ...(parsed.settings as Partial<Settings>) };
      settings.update(nextSettings);
      toast("success", "Backup restored.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not read backup file.";
      toast("error", message);
    }
  };

  const onFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void importBackup(file);
    e.target.value = "";
  };

  const doReset = () => {
    clearState();
    replaceTasks([]);
    replaceSessions([]);
    replaceGoals([]);
    settings.reset();
    setConfirmReset(false);
    toast("info", "All FocusFlow data cleared.");
  };

  return (
    <>
      <Header title="Settings" subtitle="Customize FocusFlow to fit your workflow" onMenuClick={() => {}} />

      <div className={styles.content}>
        <div className={styles.grid}>
          <Card>
            <CardHeader title="Appearance" subtitle="How FocusFlow looks" />
            <div className={styles.row}>
              <div className={styles.rowLabel}>
                <span className={styles.rowIcon}>
                  {settings.theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
                </span>
                <div>
                  <p className={styles.rowTitle}>Theme</p>
                  <p className={styles.rowDesc}>Switch between light and dark</p>
                </div>
              </div>
              <div className={styles.themeSwitch}>
                <button
                  type="button"
                  className={`${styles.themeOption} ${settings.theme === "light" ? styles.themeActive : ""}`}
                  onClick={() => settings.setTheme("light")}
                >
                  <Sun size={14} /> Light
                </button>
                <button
                  type="button"
                  className={`${styles.themeOption} ${settings.theme === "dark" ? styles.themeActive : ""}`}
                  onClick={() => settings.setTheme("dark")}
                >
                  <Moon size={14} /> Dark
                </button>
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.rowLabel}>
                <span className={styles.rowIcon}>
                  {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </span>
                <div>
                  <p className={styles.rowTitle}>Sound alerts</p>
                  <p className={styles.rowDesc}>Play a chime when a session ends</p>
                </div>
              </div>
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => update({ soundEnabled: e.target.checked })}
                />
                <span className={styles.slider} />
              </label>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Pomodoro durations"
              subtitle="In minutes — applied to new sessions"
            />
            <div className={styles.durations}>
              <Field label="Focus">
                <Input
                  type="number"
                  min={1}
                  max={90}
                  value={Math.round(settings.focusDuration / 60)}
                  onChange={(e) => update({ focusDuration: (Number(e.target.value) || 25) * 60 })}
                />
              </Field>
              <Field label="Short break">
                <Input
                  type="number"
                  min={1}
                  max={30}
                  value={Math.round(settings.shortBreakDuration / 60)}
                  onChange={(e) =>
                    update({ shortBreakDuration: (Number(e.target.value) || 5) * 60 })
                  }
                />
              </Field>
              <Field label="Long break">
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={Math.round(settings.longBreakDuration / 60)}
                  onChange={(e) =>
                    update({ longBreakDuration: (Number(e.target.value) || 15) * 60 })
                  }
                />
              </Field>
              <Field label="Long break every">
                <Select
                  value={settings.longBreakInterval}
                  onChange={(e) => update({ longBreakInterval: Number(e.target.value) || 4 })}
                >
                  <option value={2}>2 sessions</option>
                  <option value={3}>3 sessions</option>
                  <option value={4}>4 sessions</option>
                  <option value={5}>5 sessions</option>
                  <option value={6}>6 sessions</option>
                </Select>
              </Field>
            </div>
            <div className={styles.row}>
              <div className={styles.rowLabel}>
                <span className={styles.rowIcon}><Clock size={16} /></span>
                <div>
                  <p className={styles.rowTitle}>Auto-start breaks</p>
                  <p className={styles.rowDesc}>Begin the next break automatically</p>
                </div>
              </div>
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreaks}
                  onChange={(e) => update({ autoStartBreaks: e.target.checked })}
                />
                <span className={styles.slider} />
              </label>
            </div>
            <div className={styles.row}>
              <div className={styles.rowLabel}>
                <span className={styles.rowIcon}><Clock size={16} /></span>
                <div>
                  <p className={styles.rowTitle}>Auto-start Pomodoros</p>
                  <p className={styles.rowDesc}>Begin the next focus automatically</p>
                </div>
              </div>
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={settings.autoStartPomodoros}
                  onChange={(e) => update({ autoStartPomodoros: e.target.checked })}
                />
                <span className={styles.slider} />
              </label>
            </div>
          </Card>
        </div>

        <Card>
          <CardHeader
            title="Data & backup"
            subtitle="Your data lives only in this browser. Export it any time."
          />
          <div className={styles.actionsRow}>
            <Button variant="secondary" icon={<Download size={16} />} onClick={exportBackup}>
              Export backup
            </Button>
            <Button
              variant="secondary"
              icon={<Upload size={16} />}
              onClick={() => fileRef.current?.click()}
            >
              Import backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={onFilePicked}
              hidden
            />
            <Button
              variant="ghost"
              icon={<RotateCcw size={16} />}
              onClick={() => settings.reset()}
            >
              Reset settings
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 size={16} />}
              onClick={() => setConfirmReset(true)}
            >
              Erase all data
            </Button>
          </div>
          <p className={styles.note}>
            <strong>About your data:</strong> FocusFlow never sends anything to a server.
            All your tasks, sessions, goals, and settings are stored locally in this browser
            using <code>localStorage</code>. Clearing your browser storage will erase them —
            export a backup first if you want to keep your history.
          </p>
        </Card>

        <Card>
          <CardHeader title="About" subtitle="FocusFlow — v1.0.0 · MIT License" />
          <p className={styles.about}>
            FocusFlow is a minimalist, local-first productivity application combining task
            management, Pomodoro sessions, daily goals, and productivity analytics. Built with
            React, TypeScript, Vite, and Zustand.
          </p>
          <p className={styles.about}>
            Every number you see in the dashboard and analytics comes from real tasks and
            sessions you logged — no synthetic data, no random charts.
          </p>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Erase all data?"
        message="This permanently deletes every task, session, goal, and setting stored in this browser. This action cannot be undone."
        confirmLabel="Erase everything"
        destructive
        onConfirm={doReset}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}
