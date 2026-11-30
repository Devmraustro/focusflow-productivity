import clsx from "clsx";
import styles from "./ProgressBar.module.css";

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  tone?: "accent" | "success" | "warning" | "danger";
  showValue?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  max,
  label,
  tone = "accent",
  showValue,
  className,
}: ProgressBarProps) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const pct = Math.round(ratio * 100);
  return (
    <div className={clsx(styles.wrap, className)}>
      {(label || showValue) && (
        <div className={styles.row}>
          {label && <span className={styles.label}>{label}</span>}
          {showValue && <span className={styles.value}>{pct}%</span>}
        </div>
      )}
      <div className={styles.track} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={clsx(styles.fill, styles[tone])} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
