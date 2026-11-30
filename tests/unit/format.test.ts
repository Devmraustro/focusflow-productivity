import { describe, expect, it } from "vitest";
import { formatClock, formatDuration, formatMinutes } from "@/utils/format";

describe("format utils", () => {
  it("formatClock zero-pads minutes and seconds", () => {
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(5)).toBe("00:05");
    expect(formatClock(65)).toBe("01:05");
    expect(formatClock(25 * 60)).toBe("25:00");
  });

  it("formatClock never goes negative", () => {
    expect(formatClock(-100)).toBe("00:00");
  });

  it("formatDuration shows hours and minutes, dropping zero units", () => {
    expect(formatDuration(0)).toBe("0s");
    expect(formatDuration(45)).toBe("45s");
    expect(formatDuration(60)).toBe("1m");
    expect(formatDuration(25 * 60)).toBe("25m");
    expect(formatDuration(3 * 3600 + 20 * 60)).toBe("3h 20m");
  });

  it("formatMinutes converts minutes to the H/M/S form", () => {
    expect(formatMinutes(0)).toBe("0s");
    expect(formatMinutes(25)).toBe("25m");
    expect(formatMinutes(80)).toBe("1h 20m");
  });
});
