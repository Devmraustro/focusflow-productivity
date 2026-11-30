import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, ListTodo, Timer, BarChart3, Target, Settings as SettingsIcon, Search, Play, Pause, RotateCcw, Download, Moon, Sun } from "lucide-react";
import { useTimerStore } from "@/store/timerStore";
import { useSettingsStore } from "@/store/settingsStore";
import { readState } from "@/services/storage";
import { serializeBackup, downloadJson } from "@/services/backup";
import { toast } from "@/components/Toast";
import styles from "./CommandPalette.module.css";

interface Command { id: string; label: string; hint?: string; icon: React.ReactNode; action: () => void; category: string; }

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const timer = useTimerStore();
  const settings = useSettingsStore();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("focusflow:command-palette", onOpen as EventListener);
    return () => window.removeEventListener("focusflow:command-palette", onOpen as EventListener);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex((i) => Math.min(i + 1, commands.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIndex((i) => Math.max(i - 1, 0)); }
      else if (e.key === "Enter") { e.preventDefault(); const cmd = commands[selectedIndex]; if (cmd) { cmd.action(); setOpen(false); } }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const commands: Command[] = useMemo(() => {
    const close = () => setOpen(false);
    return [
      { id: "nav-dashboard", label: "Go to Dashboard", icon: <LayoutDashboard size={16} />, category: "Navigation", action: () => { navigate("/"); close(); } },
      { id: "nav-tasks", label: "Go to Tasks", icon: <ListTodo size={16} />, category: "Navigation", action: () => { navigate("/tasks"); close(); } },
      { id: "nav-focus", label: "Go to Focus Timer", icon: <Timer size={16} />, category: "Navigation", action: () => { navigate("/focus"); close(); } },
      { id: "nav-analytics", label: "Go to Analytics", icon: <BarChart3 size={16} />, category: "Navigation", action: () => { navigate("/analytics"); close(); } },
      { id: "nav-goals", label: "Go to Goals", icon: <Target size={16} />, category: "Navigation", action: () => { navigate("/goals"); close(); } },
      { id: "nav-settings", label: "Go to Settings", icon: <SettingsIcon size={16} />, category: "Navigation", action: () => { navigate("/settings"); close(); } },
      { id: "timer-start", label: "Start Timer", icon: <Play size={16} />, category: "Timer", action: () => { timer.start(); close(); } },
      { id: "timer-pause", label: "Pause Timer", icon: <Pause size={16} />, category: "Timer", action: () => { timer.pause(); close(); } },
      { id: "timer-reset", label: "Reset Timer", icon: <RotateCcw size={16} />, category: "Timer", action: () => { timer.reset(); close(); } },
      { id: "theme-dark", label: "Switch to Dark Theme", icon: <Moon size={16} />, category: "Settings", action: () => { settings.setTheme("dark"); close(); } },
      { id: "theme-light", label: "Switch to Light Theme", icon: <Sun size={16} />, category: "Settings", action: () => { settings.setTheme("light"); close(); } },
      { id: "backup-export", label: "Export Backup", hint: "Download JSON", icon: <Download size={16} />, category: "Data", action: () => { const json = serializeBackup(readState()); const stamp = new Date().toISOString().slice(0, 10); downloadJson(`focusflow-backup-${stamp}.json`, json); toast("success", "Backup downloaded."); close(); } },
    ];
  }, [navigate, timer, settings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => { setSelectedIndex(0); }, [query]);
  if (!open) return null;
  let lastCategory = "";
  return (
    <div className={styles.overlay} onClick={() => setOpen(false)}>
      <div className={styles.palette} onClick={(e) => e.stopPropagation()}>
        <div className={styles.searchBar}><Search size={16} className={styles.searchIcon} /><input autoFocus type="text" placeholder="Type a command or search…" value={query} onChange={(e) => setQuery(e.target.value)} className={styles.input} /><kbd className={styles.kbd}>ESC</kbd></div>
        <div className={styles.list}>
          {filtered.length === 0 && <div className={styles.empty}>No commands found.</div>}
          {filtered.map((cmd, i) => { const showCategory = cmd.category !== lastCategory; lastCategory = cmd.category; return (<div key={cmd.id}>{showCategory && <div className={styles.categoryLabel}>{cmd.category}</div>}<button type="button" className={`${styles.item} ${i === selectedIndex ? styles.selected : ""}`} onClick={() => { cmd.action(); setOpen(false); }} onMouseEnter={() => setSelectedIndex(i)}><span className={styles.itemIcon}>{cmd.icon}</span><span className={styles.itemLabel}>{cmd.label}</span>{cmd.hint && <span className={styles.itemHint}>{cmd.hint}</span>}</button></div>); })}
        </div>
        <div className={styles.footer}><span><kbd className={styles.kbd}>↑↓</kbd> navigate</span><span><kbd className={styles.kbd}>↵</kbd> select</span><span><kbd className={styles.kbd}>ESC</kbd> close</span></div>
      </div>
    </div>
  );
}
