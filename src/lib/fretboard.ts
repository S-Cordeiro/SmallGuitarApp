/** Fretboard shapes for the cheat sheet, computed from the standard tuning. */
import { noteName, STANDARD_TUNING } from "./tunings";

/** `string` 0 is the low E, 5 the high E. */
export type FretDot = { string: number; fret: number; label: string; root: boolean };

export const PENTATONIC_MINOR = [0, 3, 5, 7, 10];
export const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];

const MAX_FRET = 17;

export const pitchClass = (midi: number) => ((midi % 12) + 12) % 12;
const openString = (string: number) => STANDARD_TUNING[string] ?? 0;

/** First fret at or above `from` where `string` plays the pitch class. */
function fretOf(string: number, pc: number, from: number): number {
  let fret = from;
  while (pitchClass(openString(string) + fret) !== pc) fret++;
  return fret;
}

/** Walks up the scale from a low E fret, putting `perString` notes on each string. */
function scaleShape(
  rootPc: number,
  intervals: readonly number[],
  degree: number,
  startFret: number,
  perString: number,
): FretDot[] {
  const dots: FretDot[] = [];
  let midi = openString(0) + startFret;
  let step = degree;
  for (let string = 0; string < 6; string++) {
    for (let k = 0; k < perString; k++) {
      dots.push({
        string,
        fret: midi - openString(string),
        label: noteName(midi).letter,
        root: pitchClass(midi) === rootPc,
      });
      const here = intervals[step % intervals.length] ?? 0;
      const next = intervals[(step + 1) % intervals.length] ?? 0;
      midi += (next - here + 12) % 12;
      step++;
    }
  }
  return dots;
}

/**
 * One shape per scale degree (5 for the pentatonic, 7 for the major scale with 3 notes
 * per string). Position 1 starts on the root; later ones move up the neck.
 */
export function scalePositions(
  rootPc: number,
  intervals: readonly number[],
  perString: number,
): FretDot[][] {
  const rootFret = fretOf(0, rootPc, 0);
  return intervals.map((interval, degree) => {
    const start = fretOf(0, pitchClass(rootPc + interval), rootFret);
    const shape = scaleShape(rootPc, intervals, degree, start, perString);
    const lower = start > 12 ? scaleShape(rootPc, intervals, degree, start - 12, perString) : null;
    return lower && lower.every((dot) => dot.fret >= 0) ? lower : shape;
  });
}

export const STRING_SETS = [
  [0, 1, 2],
  [1, 2, 3],
  [2, 3, 4],
  [3, 4, 5],
] as const;

const TRIADS = {
  major: { intervals: [0, 4, 7], labels: ["R", "3", "5"] },
  minor: { intervals: [0, 3, 7], labels: ["R", "♭3", "5"] },
};

export type TriadQuality = keyof typeof TRIADS;
export const INVERSION_NAMES = ["Fondamentale", "1er renversement", "2e renversement"];

/** Closed triad on three adjacent strings, lowest string playing chord tone `inversion`. */
function triadShape(
  rootPc: number,
  quality: TriadQuality,
  strings: readonly number[],
  inversion: number,
): FretDot[] {
  const { intervals, labels } = TRIADS[quality];
  const lowest = strings[0] ?? 0;
  for (let from = 0; from <= MAX_FRET; from++) {
    const dots: FretDot[] = [];
    let midi =
      openString(lowest) + fretOf(lowest, pitchClass(rootPc + (intervals[inversion] ?? 0)), from);
    strings.forEach((string, i) => {
      const tone = (inversion + i) % 3;
      const pc = pitchClass(rootPc + (intervals[tone] ?? 0));
      while (pitchClass(midi) !== pc) midi++;
      dots.push({
        string,
        fret: midi - openString(string),
        label: labels[tone] ?? "",
        root: tone === 0,
      });
    });
    if (dots.every((dot) => dot.fret >= 0 && dot.fret <= MAX_FRET)) return dots;
  }
  return [];
}

/** For each group of three strings, the 3 inversions ordered up the neck. */
export function triadShapes(rootPc: number, quality: TriadQuality) {
  return STRING_SETS.map((strings) => ({
    strings,
    shapes: [0, 1, 2]
      .map((inversion) => ({ inversion, dots: triadShape(rootPc, quality, strings, inversion) }))
      .sort((a, b) => minFret(a.dots) - minFret(b.dots)),
  }));
}

/** Every natural note (no sharps) from the open string to `lastFret`. */
export function naturalNotes(lastFret = 12): FretDot[] {
  const dots: FretDot[] = [];
  for (let string = 0; string < 6; string++) {
    for (let fret = 0; fret <= lastFret; fret++) {
      const { letter } = noteName(openString(string) + fret);
      if (letter.length === 1) dots.push({ string, fret, label: letter, root: false });
    }
  }
  return dots;
}

const minFret = (dots: FretDot[]) => Math.min(...dots.map((d) => d.fret));

/** Frets to draw around a shape: at least `cells` wide, starting just before it. */
export function fretWindow(dots: FretDot[], cells = 4): { from: number; to: number } {
  const low = minFret(dots);
  const high = Math.max(...dots.map((d) => d.fret));
  const from = low <= 1 ? 0 : low;
  return { from, to: Math.max(high, from + cells - 1) };
}

export const NATURAL_PITCH_CLASSES = [0, 2, 4, 5, 7, 9, 11];

/** A random natural note, different from the previous one. */
export function randomNaturalNote(previous: number | null, random = Math.random): number {
  const choices = NATURAL_PITCH_CLASSES.filter((pc) => pc !== previous);
  return choices[Math.floor(random() * choices.length)] ?? 0;
}
