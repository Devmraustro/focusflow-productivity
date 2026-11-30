import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Toaster } from "@/components/Toast";
import { useTheme } from "@/hooks/useTheme";
import styles from "./AppShell.module.css";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={styles.shell}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className={styles.main}>
        {children}
      </div>
      <Toaster />
    </div>
  );
}

export function useSidebarToggle() {
  const [open, setOpen] = useState(false);
  return { open, setOpen };
}
