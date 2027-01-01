import { describe, expect, it } from "vitest";
import {
  MAJOR_SCALE,
  naturalNotes,
  PENTATONIC_MINOR,
  randomNaturalNote,
  scalePositions,
  triadShapes,
  type FretDot,
} from "./fretboard";

const frets = (dots: FretDot[], string: number) =>
  dots.filter((d) => d.string === string).map((d) => d.fret);

describe("scalePositions", () => {
  it("gives the classic 5 boxes of A minor pentatonic", () => {
    const positions = scalePositions(9, PENTATONIC_MINOR, 2);
    expect(positions).toHaveLength(5);
    const first = positions[0] ?? [];
    expect(frets(first, 0)).toEqual([5, 8]);
    expect(frets(first, 3)).toEqual([5, 7]);
    expect(frets(first, 4)).toEqual([5, 8]); // B string shift
    expect(frets(first, 5)).toEqual([5, 8]);
    expect(first.filter((d) => d.root).map((d) => d.label)).toEqual(["A", "A", "A"]);
    expect(positions.map((p) => frets(p, 0)[0])).toEqual([5, 8, 10, 12, 3]);
  });

  it("gives 7 three-notes-per-string shapes for G major", () => {
    const positions = scalePositions(7, MAJOR_SCALE, 3);
    expect(positions).toHaveLength(7);
    const first = positions[0] ?? [];
    expect(frets(first, 0)).toEqual([3, 5, 7]);
    expect(frets(first, 2)).toEqual([4, 5, 7]);
    expect(frets(first, 5)).toEqual([5, 7, 8]);
    positions.forEach((p) => expect(p).toHaveLength(18));
  });
});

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

describe("naturalNotes", () => {
  it("lists natural notes only", () => {
    const dots = naturalNotes(12);
    expect(dots.every((d) => d.label.length === 1)).toBe(true);
    expect(dots.find((d) => d.string === 1 && d.fret === 2)?.label).toBe("B");
    expect(dots.filter((d) => d.string === 0)).toHaveLength(8); // E F G A B C D E
  });
});

describe("randomNaturalNote", () => {
  it("never repeats the previous note", () => {
    for (let i = 0; i < 50; i++) expect(randomNaturalNote(0, () => i / 50)).not.toBe(0);
  });
});
