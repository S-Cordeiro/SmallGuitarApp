import { describe, expect, it } from "vitest";
import { randomTriadChallenge, triadProgress, triadShapes, triadVoicings } from "./triads";

describe("triadShapes", () => {
  it("gives 3 inversions on each of the 4 string groups", () => {
    const groups = triadShapes(0, "major");
    expect(groups).toHaveLength(4);
    groups.forEach((g) => expect(g.shapes).toHaveLength(3));
  });

  it("builds a correct C major root position on D-G-B", () => {
    const group = triadShapes(0, "major")[2];
    const root = group?.shapes.find((s) => s.inversion === 0)?.dots ?? [];
    expect(root.map((d) => [d.string, d.fret, d.label])).toEqual([
      [2, 10, "R"],
      [3, 9, "3"],
      [4, 8, "5"],
    ]);
  });

  it("labels the minor third", () => {
    const labels = triadShapes(0, "minor").flatMap((g) =>
      g.shapes.flatMap((s) => s.dots.map((d) => d.label)),
    );
    expect(new Set(labels)).toEqual(new Set(["R", "♭3", "5"]));
  });

  it("keeps every triad within a hand span", () => {
    for (const quality of ["major", "minor"] as const) {
      for (const group of triadShapes(0, quality)) {
        for (const { dots } of group.shapes) {
          const fs = dots.map((d) => d.fret);
          expect(Math.max(...fs) - Math.min(...fs)).toBeLessThanOrEqual(4);
        }
      }
    }
  });
});

describe("triadVoicings", () => {
  it("finds every octave that fits on the neck", () => {
    const voicings = triadVoicings(4, "major", [2, 3, 4], 0); // E major on D-G-B
    expect(voicings.map((v) => v.map((d) => d.fret))).toEqual([
      [2, 1, 0],
      [14, 13, 12],
    ]);
  });

  it("skips places beyond the 17th fret", () => {
    const voicings = triadVoicings(2, "minor", [3, 4, 5], 0); // Dm on G-B-E
    expect(voicings.map((v) => v.map((d) => d.fret))).toEqual([[7, 6, 5]]);
  });
});

describe("randomTriadChallenge", () => {
  it("puts the root on the right string and lists playable voicings", () => {
    for (let i = 0; i < 40; i++) {
      const challenge = randomTriadChallenge("major", true, () => (i * 0.137) % 1);
      expect(challenge.voicings.length).toBeGreaterThan(0);
      challenge.voicings.forEach((notes) => expect(notes).toHaveLength(3));
      const pcs = challenge.voicings[0]?.map((m) => m % 12) ?? [];
      const hintFirst = challenge.voicings[0]?.[challenge.hintPosition] ?? -1;
      expect(hintFirst % 12).toBe(challenge.rootPc);
      expect(pcs).toContain(challenge.rootPc);
    }
  });
});

describe("randomTriadChallenge without sharps", () => {
  it("only picks natural roots", () => {
    for (let i = 0; i < 50; i++) {
      const { rootPc } = randomTriadChallenge("minor", false, () => (i * 0.173) % 1);
      expect([0, 2, 4, 5, 7, 9, 11]).toContain(rootPc);
    }
  });
});

describe("triadProgress", () => {
  it("counts notes of the closest voicing", () => {
    const voicings = [
      [50, 55, 59],
      [62, 67, 71],
    ];
    expect(triadProgress([], voicings)).toBe(0);
    expect(triadProgress([55, 62], voicings)).toBe(1);
    expect(triadProgress([50, 59, 40], voicings)).toBe(2);
    expect(triadProgress([59, 55, 50], voicings)).toBe(3);
  });
});
