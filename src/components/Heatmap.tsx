import { useMemo } from "react";
import type { FocusSession } from "@/types";
import { computeHeatmap, HEATMAP_LEVEL_COLORS, MONTH_LABELS, DAY_LABELS } from "@/utils/heatmap";
import styles from "./Heatmap.module.css";

interface HeatmapProps { sessions: FocusSession[]; weeks?: number; }

export function Heatmap({ sessions, weeks = 52 }: HeatmapProps) {
  const cells = useMemo(() => computeHeatmap(sessions, weeks), [sessions, weeks]);
  const weeksData = useMemo(() => { const result: typeof cells[] = []; for (let i = 0; i < cells.length; i += 7) { result.push(cells.slice(i, i + 7)); } return result; }, [cells]);
  const monthLabels = useMemo(() => { const labels: { index: number; label: string }[] = []; let lastMonth = -1; weeksData.forEach((week, weekIndex) => { const firstCell = week[0]; if (firstCell) { const month = new Date(firstCell.date + "T00:00:00").getMonth(); if (month !== lastMonth) { labels.push({ index: weekIndex, label: MONTH_LABELS[month] ?? "" }); lastMonth = month; } } }); return labels; }, [weeksData]);
  return (
    <div className={styles.wrap}>
      <div className={styles.scrollArea}><div className={styles.grid}><div className={styles.monthRow}><div className={styles.dayLabelSpacer} />{weeksData.map((_, weekIndex) => { const label = monthLabels.find((m) => m.index === weekIndex); return (<div key={weekIndex} className={styles.monthLabel}>{label?.label ?? ""}</div>); })}</div><div className={styles.body}><div className={styles.dayLabelCol}>{DAY_LABELS.map((label, i) => (<div key={i} className={styles.dayLabel}>{label}</div>))}</div>{weeksData.map((week, weekIndex) => (<div key={weekIndex} className={styles.week}>{week.map((cell) => (<div key={cell.date} className={styles.cell} style={{ background: HEATMAP_LEVEL_COLORS[cell.level] }} title={`${cell.date}: ${cell.focusMinutes}m focus`} />))}</div>))}</div></div></div>
      <div className={styles.legend}><span className={styles.legendLabel}>Less</span>{[0, 1, 2, 3, 4].map((level) => (<div key={level} className={styles.cell} style={{ background: HEATMAP_LEVEL_COLORS[level as 0 | 1 | 2 | 3 | 4] }} />))}<span className={styles.legendLabel}>More</span></div>
    </div>
  );
}
