import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { CommandPalette } from "@/components/CommandPalette";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { TasksPage } from "@/features/tasks/TasksPage";
import { FocusPage } from "@/features/timer/FocusPage";
import { AnalyticsPage } from "@/features/analytics/AnalyticsPage";
import { GoalsPage } from "@/features/goals/GoalsPage";
import { SettingsPage } from "@/features/settings/SettingsPage";
import { useTaskStore } from "@/store/taskStore";
import { useEffect } from "react";

export function App() {
  useKeyboardShortcuts();
  useEffect(() => {
    useTaskStore.getState().checkRecurring();
  }, []);
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/focus" element={<FocusPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<DashboardPage />} />
        </Routes>
        <CommandPalette />
      </AppShell>
    </BrowserRouter>
  );
}
