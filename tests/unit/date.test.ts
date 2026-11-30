import { describe, expect, it } from "vitest";
import { todayKey, lastSevenDayKeys, isSameLocalDay, weekdayLabel } from "@/utils/date";

describe("date utils", () => {
  it("todayKey returns yyyy-MM-dd in local time", () => {
    const key = todayKey(new Date("2025-03-07T10:00:00"));
    expect(key).toBe("2025-03-07");
  });

  it("todayKey zero-pads month and day", () => {
    expect(todayKey(new Date("2025-01-01T00:00:00"))).toBe("2025-01-01");
    expect(todayKey(new Date("2025-12-31T23:59:59"))).toBe("2025-12-31");
  });

  it("isSameLocalDay matches by local date, not absolute timestamp", () => {
    expect(isSameLocalDay("2025-03-07T15:30:00", new Date("2025-03-07T08:00:00"))).toBe(true);
    expect(isSameLocalDay("2025-03-07T15:30:00", new Date("2025-03-08T08:00:00"))).toBe(false);
  });

  it("lastSevenDayKeys returns 7 keys ending today, oldest first", () => {
    const keys = lastSevenDayKeys(new Date("2025-03-07T12:00:00"));
    expect(keys).toHaveLength(7);
    expect(keys[0]).toBe("2025-03-01");
    expect(keys[6]).toBe("2025-03-07");
  });

  it("weekdayLabel returns a 3-letter English weekday", () => {
    expect(weekdayLabel(new Date("2025-03-07T12:00:00"))).toBe("Fri");
    expect(weekdayLabel(new Date("2025-03-09T12:00:00"))).toBe("Sun");
  });
});
