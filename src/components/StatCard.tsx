import clsx from "clsx";
import type { HTMLAttributes } from "react";
import styles from "./StatCard.module.css";

interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  tone?: "default" | "accent" | "success" | "warning";
  hint?: string;
}

export function StatCard({ label, value, icon, tone = "default", hint, className, ...rest }: StatCardProps) {
  return (
    <div className={clsx(styles.card, styles[tone], className)} {...rest}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        {icon && <span className={styles.icon}>{icon}</span>}
      </div>
      <p className={styles.value}>{value}</p>
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}
