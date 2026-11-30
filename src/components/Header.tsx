import { Menu } from "lucide-react";
import styles from "./Header.module.css";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onMenuClick: () => void;
  right?: React.ReactNode;
}

export function Header({ title, subtitle, onMenuClick, right }: HeaderProps) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <div className={styles.titleBlock}>
          <p className={styles.greeting}>{greeting}</p>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>
      {right && <div className={styles.right}>{right}</div>}
    </header>
  );
}
