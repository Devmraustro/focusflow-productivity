import { CloudRain, Waves, Coffee, Trees, Flame, VolumeX } from "lucide-react";
import { useSettingsStore } from "@/store/settingsStore";
import { Card, CardHeader } from "@/components/Card";
import type { Settings } from "@/types";
import styles from "./AmbientSounds.module.css";

const SOUNDS: { key: Settings["ambientSound"]; label: string; icon: React.ReactNode }[] = [
  { key: "none", label: "None", icon: <VolumeX size={18} /> },
  { key: "rain", label: "Rain", icon: <CloudRain size={18} /> },
  { key: "ocean", label: "Ocean", icon: <Waves size={18} /> },
  { key: "cafe", label: "Cafe", icon: <Coffee size={18} /> },
  { key: "forest", label: "Forest", icon: <Trees size={18} /> },
  { key: "fire", label: "Fire", icon: <Flame size={18} /> },
];

export function AmbientSounds() {
  const ambientSound = useSettingsStore((s) => s.ambientSound);
  const update = useSettingsStore((s) => s.update);
  return (
    <Card>
      <CardHeader title="Ambient sounds" subtitle="Background audio for deep focus" />
      <div className={styles.grid}>
        {SOUNDS.map((sound) => (
          <button key={sound.key} type="button" className={`${styles.button} ${ambientSound === sound.key ? styles.active : ""}`} onClick={() => update({ ambientSound: sound.key })}><span className={styles.icon}>{sound.icon}</span><span className={styles.label}>{sound.label}</span></button>
        ))}
      </div>
    </Card>
  );
}
