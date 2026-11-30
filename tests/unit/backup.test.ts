import { describe, expect, it, beforeEach } from "vitest";
import { serializeBackup, parseBackup } from "@/services/backup";
import { EMPTY_STATE } from "@/services/storage";

describe("backup service", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("serializes state to pretty-printed JSON", () => {
    const json = serializeBackup(EMPTY_STATE);
    expect(json).toContain('"version"');
    expect(json).toContain('"tasks"');
    expect(json).toContain('"settings"');
    expect(json.includes("\n")).toBe(true);
  });

  it("parses a valid backup object", () => {
    const json = serializeBackup(EMPTY_STATE);
    const parsed = parseBackup(json);
    expect(parsed.version).toBe(1);
    expect(Array.isArray(parsed.tasks)).toBe(true);
    expect(Array.isArray(parsed.sessions)).toBe(true);
    expect(Array.isArray(parsed.goals)).toBe(true);
  });

  it("rejects non-JSON input with a clear message", () => {
    expect(() => parseBackup("not json")).toThrow("valid JSON");
  });

  it("rejects objects missing required collections", () => {
    expect(() => parseBackup(JSON.stringify({ version: 1 }))).toThrow("tasks array");
    expect(() => parseBackup(JSON.stringify({ version: 1, tasks: [] }))).toThrow("sessions array");
    expect(() =>
      parseBackup(JSON.stringify({ version: 1, tasks: [], sessions: [] })),
    ).toThrow("goals array");
    expect(() =>
      parseBackup(
        JSON.stringify({ version: 1, tasks: [], sessions: [], goals: [] }),
      ),
    ).toThrow("settings object");
  });

  it("accepts backups that omit the version field and defaults to 1", () => {
    const json = JSON.stringify({
      tasks: [],
      sessions: [],
      goals: [],
      settings: { focusDuration: 25 * 60 },
    });
    const parsed = parseBackup(json);
    expect(parsed.version).toBe(1);
  });
});
