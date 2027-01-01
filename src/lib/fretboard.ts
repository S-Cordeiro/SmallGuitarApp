/** Fretboard shapes for the cheat sheet, computed from the standard tuning. */
import { noteName, STANDARD_TUNING } from "./tunings";

/** `string` 0 is the low E, 5 the high E. */
export type FretDot = {
  string: number;
  fret: number;
  label: string;
  root: boolean;
  /** Sharp notes are drawn in another color. */
  sharp?: boolean;
};

export const MAX_FRET = 17;

export const PENTATONIC_MINOR = [0, 3, 5, 7, 10];
export const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];

export const pitchClass = (midi: number) => ((midi % 12) + 12) % 12;
export const openString = (string: number) => STANDARD_TUNING[string] ?? 0;

/** First fret at or above `from` where `string` plays the pitch class. */
export function fretOf(string: number, pc: number, from: number): number {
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

/** Every note from the open string to `lastFret`; sharps are flagged. */
export function fretboardNotes(lastFret = 12): FretDot[] {
  const dots: FretDot[] = [];
  for (let string = 0; string < 6; string++) {
    for (let fret = 0; fret <= lastFret; fret++) {
      const { letter } = noteName(openString(string) + fret);
      dots.push({ string, fret, label: letter, root: false, sharp: letter.length > 1 });
    }
  }
  return dots;
}

export const minFret = (dots: FretDot[]) => Math.min(...dots.map((d) => d.fret));

/** Frets to draw around a shape: at least `cells` wide, starting just before it. */
export function fretWindow(dots: FretDot[], cells = 4): { from: number; to: number } {
  const low = minFret(dots);
  const high = Math.max(...dots.map((d) => d.fret));
  const from = low <= 1 ? 0 : low;
  return { from, to: Math.max(high, from + cells - 1) };
}

export const NATURAL_PITCH_CLASSES = [0, 2, 4, 5, 7, 9, 11];
const ALL_PITCH_CLASSES = Array.from({ length: 12 }, (_, pc) => pc);

/** Pitch classes a game may ask for: the 7 natural notes, or all 12 with the sharps. */
export const gamePitchClasses = (withSharps: boolean) =>
  withSharps ? ALL_PITCH_CLASSES : NATURAL_PITCH_CLASSES;

/** A random note, different from the previous one. */
export function randomNote(
  previous: number | null,
  withSharps: boolean,
  random = Math.random,
): number {
  const choices = gamePitchClasses(withSharps).filter((pc) => pc !== previous);
  return choices[Math.floor(random() * choices.length)] ?? 0;
}
