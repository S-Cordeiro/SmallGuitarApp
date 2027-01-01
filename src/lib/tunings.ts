/** Guitar tunings, from the lowest (6th) string to the highest. Notes are MIDI numbers. */
export const TUNINGS = [
  { id: "standard", label: "Standard", notes: [40, 45, 50, 55, 59, 64] },
  { id: "drop-d", label: "Drop D", notes: [38, 45, 50, 55, 59, 64] },
  { id: "open-d", label: "Open D", notes: [38, 45, 50, 54, 57, 62] },
] as const;

export type Tuning = (typeof TUNINGS)[number];

const LETTERS = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const FRENCH = ["Do", "Do♯", "Ré", "Ré♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"];

export function noteFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export function noteName(midi: number): { letter: string; french: string } {
  const index = ((midi % 12) + 12) % 12;
  return { letter: LETTERS[index] ?? "", french: FRENCH[index] ?? "" };
}

/** Cents between two frequencies (100 cents = 1 semitone). Positive = too high. */
export function centsOff(frequency: number, target: number): number {
  return 1200 * Math.log2(frequency / target);
}

/** The string of the tuning closest to the heard frequency, and how far off it is. */
export function closestString(
  frequency: number,
  notes: readonly number[],
): { index: number; cents: number } {
  let index = 0;
  let cents = Infinity;
  notes.forEach((midi, i) => {
    const offset = centsOff(frequency, noteFrequency(midi));
    if (Math.abs(offset) < Math.abs(cents)) {
      index = i;
      cents = offset;
    }
  });
  return { index, cents };
}
