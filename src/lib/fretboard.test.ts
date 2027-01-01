import { describe, expect, it } from "vitest";
import {
  fretboardNotes,
  MAJOR_SCALE,
  PENTATONIC_MINOR,
  randomNote,
  scalePositions,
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

describe("fretboardNotes", () => {
  it("lists every note and flags the sharps", () => {
    const dots = fretboardNotes(12);
    expect(dots).toHaveLength(6 * 13);
    expect(dots.find((d) => d.string === 1 && d.fret === 2)).toMatchObject({
      label: "B",
      sharp: false,
    });
    expect(dots.find((d) => d.string === 1 && d.fret === 1)).toMatchObject({
      label: "A♯",
      sharp: true,
    });
    expect(dots.filter((d) => d.sharp)).toHaveLength(30); // 5 sharps per octave, 6 strings
  });
});

describe("randomNote", () => {
  it("never repeats the previous note and includes sharps when asked", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 110; i++) {
      const note = randomNote(0, true, () => i / 110);
      expect(note).not.toBe(0);
      seen.add(note);
    }
    expect(seen.size).toBe(11);
  });

  it("gives only natural notes without sharps", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 60; i++) seen.add(randomNote(null, false, () => i / 60));
    expect([...seen].sort((a, b) => a - b)).toEqual([0, 2, 4, 5, 7, 9, 11]);
  });
});
