import { describe, expect, it } from "vitest";
import { daysBetween, todayInParis } from "./dates";

describe("todayInParis", () => {
  it("changes day at midnight Paris time in winter (UTC+1)", () => {
    expect(todayInParis(new Date("2026-01-15T22:59:59Z"))).toBe("2026-01-15");
    expect(todayInParis(new Date("2026-01-15T23:00:00Z"))).toBe("2026-01-16");
  });

  it("changes day at midnight Paris time in summer (UTC+2)", () => {
    expect(todayInParis(new Date("2026-07-15T21:59:59Z"))).toBe("2026-07-15");
    expect(todayInParis(new Date("2026-07-15T22:00:00Z"))).toBe("2026-07-16");
  });

  it("handles the daylight saving switch nights", () => {
    // Clocks go forward on 2026-03-29, back on 2026-10-25.
    expect(todayInParis(new Date("2026-03-28T23:30:00Z"))).toBe("2026-03-29");
    expect(todayInParis(new Date("2026-10-24T22:30:00Z"))).toBe("2026-10-25");
    expect(todayInParis(new Date("2026-10-25T22:59:00Z"))).toBe("2026-10-25");
    expect(todayInParis(new Date("2026-10-25T23:00:00Z"))).toBe("2026-10-26");
  });

  it("handles the new year", () => {
    expect(todayInParis(new Date("2026-12-31T23:00:00Z"))).toBe("2027-01-01");
  });
});

describe("daysBetween", () => {
  it("counts whole days", () => {
    expect(daysBetween("2026-01-01", "2026-01-01")).toBe(0);
    expect(daysBetween("2026-01-01", "2026-01-02")).toBe(1);
    expect(daysBetween("2026-02-28", "2026-03-01")).toBe(1);
    expect(daysBetween("2025-12-31", "2026-01-31")).toBe(31);
  });

  it("is not affected by daylight saving", () => {
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
  });

  it("is negative when the target is earlier", () => {
    expect(daysBetween("2026-01-10", "2026-01-05")).toBe(-5);
  });
});
