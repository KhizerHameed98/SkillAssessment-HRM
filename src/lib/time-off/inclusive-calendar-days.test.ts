import { describe, expect, it } from "vitest";

import { inclusiveCalendarDays } from "./inclusive-calendar-days";

describe("inclusiveCalendarDays", () => {
  it("counts inclusive calendar days", () => {
    expect(inclusiveCalendarDays("2026-05-01", "2026-05-01")).toBe(1);
    expect(inclusiveCalendarDays("2026-05-01", "2026-05-05")).toBe(5);
    expect(inclusiveCalendarDays("2026-07-01", "2026-07-03")).toBe(3);
  });

  it("returns null when end is before start", () => {
    expect(inclusiveCalendarDays("2026-05-05", "2026-05-01")).toBeNull();
  });

  it("returns null for bad format", () => {
    expect(inclusiveCalendarDays("", "2026-05-01")).toBeNull();
    expect(inclusiveCalendarDays("05-01-2026", "2026-05-01")).toBeNull();
  });
});
