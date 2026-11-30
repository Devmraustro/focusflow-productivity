import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSettingsStore } from "@/store/settingsStore";
import { useTimerStore } from "@/store/timerStore";

type ShortcutHandler = () => void;

interface ShortcutDef {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  handler: ShortcutHandler;
  preventDefault?: boolean;
  ignoreOnInput?: boolean;
}

export function useKeyboardShortcuts(extraShortcuts?: ShortcutDef[]) {
  const navigate = useNavigate();
  const enabled = useSettingsStore((s) => s.keyboardShortcutsEnabled);
  const timer = useTimerStore();

  useEffect(() => {
    if (!enabled) return;
    const baseShortcuts: ShortcutDef[] = [
      { key: "1", handler: () => navigate("/"), ignoreOnInput: true },
      { key: "2", handler: () => navigate("/tasks"), ignoreOnInput: true },
      { key: "3", handler: () => navigate("/focus"), ignoreOnInput: true },
      { key: "4", handler: () => navigate("/analytics"), ignoreOnInput: true },
      { key: "5", handler: () => navigate("/goals"), ignoreOnInput: true },
      { key: "6", handler: () => navigate("/settings"), ignoreOnInput: true },
      { key: "f", handler: () => navigate("/focus"), ignoreOnInput: true },
      { key: "n", handler: () => navigate("/tasks"), ignoreOnInput: true },
      {
        key: " ",
        handler: () => {
          const t = useTimerStore.getState();
          if (t.runtime === "running") t.pause();
          else if (t.runtime === "paused") t.resume();
          else t.start();
        },
        preventDefault: true,
        ignoreOnInput: false,
      },
      { key: "r", handler: () => useTimerStore.getState().reset(), ignoreOnInput: true },
      { key: "s", handler: () => useTimerStore.getState().skip(), ignoreOnInput: true },
      {
        key: "k",
        ctrl: true,
        meta: true,
        handler: () => window.dispatchEvent(new CustomEvent("focusflow:command-palette")),
        preventDefault: true,
      },
    ];
    const all = [...baseShortcuts, ...(extraShortcuts ?? [])];
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      for (const sc of all) {
        const ctrlMatch = sc.ctrl ? (e.ctrlKey || e.metaKey) : true;
        const metaMatch = sc.meta ? (e.metaKey || e.ctrlKey) : true;
        const keyMatch = e.key.toLowerCase() === sc.key.toLowerCase();
        if (ctrlMatch && metaMatch && keyMatch) {
          if (isInput && sc.ignoreOnInput) return;
          if (sc.preventDefault) e.preventDefault();
          sc.handler();
          return;
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, navigate, timer, extraShortcuts]);
}
