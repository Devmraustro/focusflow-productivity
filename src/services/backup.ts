import type { StorageSchema } from "./storage";

/**
 * Serializes the full app state to a pretty-printed JSON string suitable
 * for download as a backup file. Includes the schema version so future
 * imports can be migrated.
 */
export function serializeBackup(state: StorageSchema): string {
  return JSON.stringify(state, null, 2);
}

export interface BackupFile {
  version: number;
  tasks: unknown;
  sessions: unknown;
  goals: unknown;
  settings: unknown;
}

/**
 * Validates that an arbitrary string is a JSON object that at least has the
 * four FocusFlow collections. Returns a typed copy or throws with a clear
 * message so the UI can surface the failure to the user.
 */
export function parseBackup(input: string): BackupFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch {
    throw new Error("File is not valid JSON.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Backup root must be an object.");
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.tasks)) throw new Error("Backup is missing a tasks array.");
  if (!Array.isArray(obj.sessions)) throw new Error("Backup is missing a sessions array.");
  if (!Array.isArray(obj.goals)) throw new Error("Backup is missing a goals array.");
  if (!obj.settings || typeof obj.settings !== "object") {
    throw new Error("Backup is missing a settings object.");
  }

  return {
    version: typeof obj.version === "number" ? obj.version : 1,
    tasks: obj.tasks,
    sessions: obj.sessions,
    goals: obj.goals,
    settings: obj.settings,
  };
}

export function downloadJson(filename: string, contents: string): void {
  const blob = new Blob([contents], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
