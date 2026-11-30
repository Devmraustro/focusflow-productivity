import clsx from "clsx";
import type { HTMLAttributes } from "react";
import styles from "./Badge.module.css";

type Tone = "neutral" | "low" | "medium" | "high" | "success" | "info";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ tone = "neutral", className, children, ...rest }: BadgeProps) {
  return (
    <span className={clsx(styles.badge, styles[tone], className)} {...rest}>
      {children}
    </span>
  );
}
