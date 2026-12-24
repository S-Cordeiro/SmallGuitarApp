import { describe, expect, it } from "vitest";
import { pickDailySongs, songWeight } from "./daily-draw";

const songs = ["a", "b", "c", "d", "e", "f"].map((id) => ({ id }));
const today = "2026-06-15";

describe("songWeight", () => {
  it("gives the max weight to never played songs", () => {
    expect(songWeight(undefined, today)).toBe(31);
  });

  it("grows with days since last played, capped at 30 days", () => {
    expect(songWeight("2026-06-15", today)).toBe(1);
    expect(songWeight("2026-06-14", today)).toBe(2);
    expect(songWeight("2026-05-01", today)).toBe(31);
  });
});

describe("pickDailySongs", () => {
  it("is deterministic for the same seed", () => {
    const params = { songs, lastPlayed: {}, today, seed: "user:2026-06-15" };
    expect(pickDailySongs(params)).toEqual(pickDailySongs(params));
  });

  it("does not depend on the input order", () => {
    const params = { lastPlayed: {}, today, seed: "user:2026-06-15" };
    expect(pickDailySongs({ ...params, songs })).toEqual(
      pickDailySongs({ ...params, songs: [...songs].reverse() }),
    );
  });

  it("varies across seeds", () => {
    const results = new Set<string>();
    for (let i = 0; i < 50; i++) {
      results.add(pickDailySongs({ songs, lastPlayed: {}, today, seed: `s${i}` }).join(","));
    }
    expect(results.size).toBeGreaterThan(10);
  });

  it("returns 2 distinct songs by default", () => {
    for (let i = 0; i < 200; i++) {
      const picked = pickDailySongs({ songs, lastPlayed: {}, today, seed: `s${i}` });
      expect(picked).toHaveLength(2);
      expect(new Set(picked).size).toBe(2);
    }
  });

  it("returns an empty list when there is no song", () => {
    expect(pickDailySongs({ songs: [], lastPlayed: {}, today, seed: "x" })).toEqual([]);
  });

  it("returns every song when there are fewer than count", () => {
    const picked = pickDailySongs({ songs: [{ id: "a" }], lastPlayed: {}, today, seed: "x" });
    expect(picked).toEqual(["a"]);
  });

  it("respects a custom count", () => {
    const picked = pickDailySongs({ songs, lastPlayed: {}, today, seed: "x", count: 4 });
    expect(new Set(picked).size).toBe(4);
  });

  it("favours songs not played recently", () => {
    const pair = [{ id: "old" }, { id: "recent" }];
    const lastPlayed = { recent: "2026-06-14" };
    let oldCount = 0;
    let recentCount = 0;
    for (let i = 0; i < 2000; i++) {
      const [first] = pickDailySongs({ songs: pair, lastPlayed, today, seed: `s${i}`, count: 1 });
      if (first === "old") oldCount++;
      if (first === "recent") recentCount++;
    }
    // Expected ratio is 31:2.
    expect(oldCount).toBeGreaterThan(recentCount * 5);
    expect(recentCount).toBeGreaterThan(0);
  });
});
