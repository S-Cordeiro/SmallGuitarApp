import { describe, expect, it } from "vitest";
import { detectPitch, smoothFrequency } from "./pitch";
import { centsOff, nearestNote, noteFrequency, noteName } from "./tunings";

const RATE = 48000;

function tone(partials: [frequency: number, amplitude: number][], size = 4096): Float32Array {
  const samples = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    samples[i] = partials.reduce(
      (sum, [f, a]) => sum + a * Math.sin((2 * Math.PI * f * i) / RATE),
      0,
    );
  }
  return samples;
}

describe("detectPitch", () => {
  it.each([82.41, 110, 146.83, 196, 246.94, 329.63, 73.42])("finds a pure %f Hz tone", (f) => {
    const found = detectPitch(tone([[f, 0.5]]), RATE)?.frequency;
    expect(found).not.toBeNull();
    expect(Math.abs(centsOff(found ?? 0, f))).toBeLessThan(2);
  });

  it("finds the fundamental when harmonics are louder (like a real string)", () => {
    const found = detectPitch(
      tone([
        [82.41, 0.3],
        [164.82, 0.5],
        [247.23, 0.4],
      ]),
      RATE,
    );
    expect(Math.abs(centsOff(found?.frequency ?? 0, 82.41))).toBeLessThan(3);
  });

  it("still follows a quiet, fading string", () => {
    const found = detectPitch(
      tone([
        [110, 0.005],
        [220, 0.004],
      ]),
      RATE,
    );
    expect(Math.abs(centsOff(found?.frequency ?? 0, 110))).toBeLessThan(3);
  });

  it("reports a high clarity for a clean note", () => {
    expect(detectPitch(tone([[196, 0.5]]), RATE)?.clarity).toBeGreaterThan(0.95);
  });

  it("returns null for silence", () => {
    expect(detectPitch(new Float32Array(4096), RATE)).toBeNull();
  });

  it("returns null for noise", () => {
    let seed = 1;
    const noise = new Float32Array(4096).map(() => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647 - 0.5;
    });
    expect(detectPitch(noise, RATE)).toBeNull();
  });
});

describe("smoothFrequency", () => {
  it("starts from the first reading", () => {
    expect(smoothFrequency(null, 110, 0.2)).toBe(110);
  });

  it("moves only part of the way toward a nearby reading", () => {
    const next = smoothFrequency(110, 111, 0.2);
    expect(next).toBeGreaterThan(110);
    expect(next).toBeLessThan(110.5);
  });

  it("jumps straight to a new note", () => {
    expect(smoothFrequency(110, 146.83, 0.2)).toBe(146.83);
  });
});

describe("tunings", () => {
  it("computes note frequencies", () => {
    expect(noteFrequency(69)).toBeCloseTo(440);
    expect(noteFrequency(40)).toBeCloseTo(82.41, 1);
  });

  it("names notes", () => {
    expect(noteName(40)).toEqual({ letter: "E", french: "Mi" });
    expect(noteName(54)).toEqual({ letter: "F♯", french: "Fa♯" });
  });

  it("finds the nearest note and the offset", () => {
    expect(nearestNote(110)).toEqual({ midi: 45, cents: expect.closeTo(0, 3) });
    const flatLowE = nearestNote(80.5);
    expect(flatLowE.midi).toBe(40);
    expect(flatLowE.cents).toBeLessThan(-30);
    expect(nearestNote(335).cents).toBeGreaterThan(0);
    expect(nearestNote(277.18).midi).toBe(61); // C# between strings
  });

  it("keeps the held note near the boundary between two notes", () => {
    const between = noteFrequency(45.55); // a bit past halfway from A to A#
    expect(nearestNote(between).midi).toBe(46);
    expect(nearestNote(between, 45).midi).toBe(45);
    expect(nearestNote(noteFrequency(45.8), 45).midi).toBe(46);
  });
});
