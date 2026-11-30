import { useEffect } from "react";
import { useSettingsStore } from "@/store/settingsStore";

export function useTheme(): void {
  const theme = useSettingsStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0c0e13" : "#f7f8fa");
  }, [theme]);
}
