/** Closed triads on three adjacent strings, for the cheat sheet and the chord game. */
import {
  fretOf,
  gamePitchClasses,
  MAX_FRET,
  minFret,
  openString,
  pitchClass,
  type FretDot,
} from "./fretboard";
import { noteName } from "./tunings";

export const STRING_SETS = [
  [0, 1, 2],
  [1, 2, 3],
  [2, 3, 4],
  [3, 4, 5],
] as const;

export type StringSet = (typeof STRING_SETS)[number];

const TRIADS = {
  major: { intervals: [0, 4, 7], labels: ["R", "3", "5"], name: "majeur", symbol: "" },
  minor: { intervals: [0, 3, 7], labels: ["R", "♭3", "5"], name: "mineur", symbol: "m" },
};

export type TriadQuality = keyof typeof TRIADS;
export const INVERSION_NAMES = ["Fondamentale", "1er renversement", "2e renversement"];

/** Pitch class of the note on the `position`-th string (0 = lowest) of the group. */
export function triadTone(
  rootPc: number,
  quality: TriadQuality,
  inversion: number,
  position: number,
): number {
  return pitchClass(rootPc + (TRIADS[quality].intervals[(inversion + position) % 3] ?? 0));
}

/** Every place on the neck (up to MAX_FRET) where this triad fits on these strings. */
export function triadVoicings(
  rootPc: number,
  quality: TriadQuality,
  strings: readonly number[],
  inversion: number,
): FretDot[][] {
  const lowest = strings[0] ?? 0;
  const voicings: FretDot[][] = [];
  for (
    let start = fretOf(lowest, triadTone(rootPc, quality, inversion, 0), 0);
    start <= MAX_FRET;
    start += 12
  ) {
    let midi = openString(lowest) + start;
    const dots = strings.map((string, position) => {
      const pc = triadTone(rootPc, quality, inversion, position);
      while (pitchClass(midi) !== pc) midi++;
      const tone = (inversion + position) % 3;
      return {
        string,
        fret: midi - openString(string),
        label: TRIADS[quality].labels[tone] ?? "",
        root: tone === 0,
      };
    });
    if (dots.every((dot) => dot.fret >= 0 && dot.fret <= MAX_FRET)) voicings.push(dots);
  }
  return voicings;
}

/** For each group of three strings, the 3 inversions (lowest place) ordered up the neck. */
export function triadShapes(rootPc: number, quality: TriadQuality) {
  return STRING_SETS.map((strings) => ({
    strings,
    shapes: [0, 1, 2]
      .map((inversion) => ({
        inversion,
        dots: triadVoicings(rootPc, quality, strings, inversion)[0] ?? [],
      }))
      .sort((a, b) => minFret(a.dots) - minFret(b.dots)),
  }));
}

export function chordName(rootPc: number, quality: TriadQuality) {
  const { letter, french } = noteName(rootPc);
  return {
    symbol: `${letter}${TRIADS[quality].symbol}`,
    french: `${french} ${TRIADS[quality].name}`,
  };
}

export type TriadChallenge = {
  rootPc: number;
  quality: TriadQuality;
  strings: StringSet;
  inversion: number;
  /** Which of the 3 strings shows its note (0 = lowest), and that note. */
  hintPosition: number;
  hintPc: number;
  /** MIDI notes of every correct way to play it. */
  voicings: number[][];
};

/** A random triad to play; `withSharps` allows roots like C♯ or F♯. */
export function randomTriadChallenge(
  quality: TriadQuality,
  withSharps: boolean,
  random = Math.random,
): TriadChallenge {
  const pick = (count: number) => Math.floor(random() * count) % count;
  const roots = gamePitchClasses(withSharps);
  const rootPc = roots[pick(roots.length)] ?? 0;
  const strings = STRING_SETS[pick(STRING_SETS.length)] ?? STRING_SETS[0];
  const inversion = pick(3);
  const hintPosition = pick(3);
  return {
    rootPc,
    quality,
    strings,
    inversion,
    hintPosition,
    hintPc: triadTone(rootPc, quality, inversion, hintPosition),
    voicings: triadVoicings(rootPc, quality, strings, inversion).map((dots) =>
      dots.map((dot) => openString(dot.string) + dot.fret),
    ),
  };
}

/** How many notes of the closest correct voicing have been heard (3 = done). */
export function triadProgress(heard: readonly number[], voicings: number[][]): number {
  return Math.max(
    0,
    ...voicings.map((notes) => notes.filter((midi) => heard.includes(midi)).length),
  );
}
