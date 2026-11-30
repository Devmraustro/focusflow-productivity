import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import clsx from "clsx";
import styles from "./Toast.module.css";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

let pushExternal: ((kind: ToastKind, message: string) => void) | null = null;

export function toast(kind: ToastKind, message: string) {
  pushExternal?.(kind, message);
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    pushExternal = (kind, message) => {
      const id = Date.now() + Math.random();
      setItems((prev) => [...prev, { id, kind, message }]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    };
    return () => {
      pushExternal = null;
    };
  }, []);

  return createPortal(
    <div className={styles.stack} aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className={clsx(styles.toast, styles[item.kind])} role="status">
          {item.kind === "success" && <CheckCircle2 size={16} />}
          {item.kind === "error" && <AlertCircle size={16} />}
          {item.kind === "info" && <Info size={16} />}
          <span>{item.message}</span>
        </div>
      ))}
    </div>,
    document.body,
  );
}
