import { Flame } from "lucide-react";
import { useStreaks } from "@/hooks/useStreaks";
import { Card } from "@/components/Card";
import styles from "./StreakCard.module.css";

export function StreakCard() {
  const streaks = useStreaks();
  return (
    <Card className={styles.card}>
      <div className={styles.header}><div className={styles.iconWrap}><Flame size={20} className={styles.icon} /></div><div className={styles.info}><p className={styles.currentStreak}>{streaks.currentStreak} <span>day{streaks.currentStreak === 1 ? "" : "s"}</span></p><p className={styles.label}>Current streak</p></div></div>
      <div className={styles.stats}><div className={styles.stat}><p className={styles.statValue}>{streaks.longestStreak}</p><p className={styles.statLabel}>Longest</p></div><div className={styles.stat}><p className={styles.statValue}>{streaks.activeDaysThisMonth}</p><p className={styles.statLabel}>This month</p></div><div className={styles.stat}><p className={styles.statValue}>{streaks.totalActiveDays}</p><p className={styles.statLabel}>All time</p></div></div>
    </Card>
  );
}
