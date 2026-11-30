import { useEffect, useState } from "react";
import { useTimerStore } from "@/store/timerStore";

export function useTimerTick(): number {
  const tick = useTimerStore((s) => s.tick);
  const runtime = useTimerStore((s) => s.runtime);
  const [, force] = useState(0);

  useEffect(() => {
    if (runtime !== "running") return;
    const id = window.setInterval(() => {
      tick();
      force((n) => (n + 1) % 1_000_000);
    }, 250);
    return () => window.clearInterval(id);
  }, [runtime, tick]);

  return tick();
}
