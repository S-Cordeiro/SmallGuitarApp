/** Standard guitar tuning (E A D G B E), lowest string first. Notes are MIDI numbers. */
export const STANDARD_TUNING = [40, 45, 50, 55, 59, 64] as const;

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

/** The nearest note (any of the 12) to the heard frequency, and how far off it is. */
export function nearestNote(frequency: number): { midi: number; cents: number } {
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  return { midi, cents: centsOff(frequency, noteFrequency(midi)) };
}
