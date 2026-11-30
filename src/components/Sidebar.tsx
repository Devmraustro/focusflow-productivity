import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  Timer,
  BarChart3,
  Target,
  Settings as SettingsIcon,
  Moon,
  Sun,
} from "lucide-react";
import clsx from "clsx";
import { useSettingsStore } from "@/store/settingsStore";
import styles from "./Sidebar.module.css";

const NAV_ITEMS: Array<{
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}> = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/tasks", label: "Tasks", icon: ListTodo },
  { to: "/focus", label: "Focus", icon: Timer },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const theme = useSettingsStore((s) => s.theme);
  const toggleTheme = useSettingsStore((s) => s.toggleTheme);

  return (
    <>
      {open && <div className={styles.backdrop} onClick={onClose} aria-hidden />}
      <aside className={clsx(styles.sidebar, open && styles.open)} aria-label="Primary">
        <div className={styles.brand}>
          <div className={styles.logo} aria-hidden>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4l2.5 2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className={styles.brandText}>
            <span className={styles.brandName}>FocusFlow</span>
            <span className={styles.brandSub}>v1.0.0</span>
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => clsx(styles.navItem, isActive && styles.active)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
          <p className={styles.copy}>MIT License · Local-first</p>
        </div>
      </aside>
    </>
  );
}
