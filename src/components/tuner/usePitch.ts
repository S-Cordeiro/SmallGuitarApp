"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { detectPitch, smoothFrequency } from "@/lib/pitch";
import { nearestNote } from "@/lib/tunings";

export type MicStatus = "idle" | "listening" | "denied" | "unsupported";
export type NoteReading = { midi: number; cents: number };

/** Frames whose sound is less clear than this are ignored (noise, pluck attack). */
const MIN_CLARITY = 0.85;
/** Recent readings kept to drop outliers with a median. */
const WINDOW = 5;
/** Smoothing strength: lower = calmer needle, higher = faster needle. */
const SMOOTHING = 0.15;
/** Frames without a note before the display goes back to "waiting" (~1.5 s). */
const SILENT_FRAMES = 90;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/** Listens to the microphone and returns the note heard and how far off it is. */
export function usePitch(onReading?: (reading: NoteReading) => void) {
  const [status, setStatus] = useState<MicStatus>("idle");
  const [reading, setReading] = useState<NoteReading | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const onReadingRef = useRef(onReading);

  useEffect(() => {
    onReadingRef.current = onReading;
  }, [onReading]);

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setReading(null);
    setStatus("idle");
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }
    // Created right away, while still inside the tap: otherwise iOS keeps the audio paused.
    const context = new AudioContext();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch {
      void context.close();
      setStatus("denied");
      return;
    }
    await context.resume();

    // Keep only the guitar's range: removes hum below and hiss above.
    const highpass = new BiquadFilterNode(context, { type: "highpass", frequency: 60 });
    const lowpass = new BiquadFilterNode(context, { type: "lowpass", frequency: 1200 });
    const analyser = new AnalyserNode(context, { fftSize: 4096 });
    context.createMediaStreamSource(stream).connect(highpass).connect(lowpass).connect(analyser);

    const samples = new Float32Array(analyser.fftSize);
    const recent: number[] = [];
    let smoothed: number | null = null;
    let note: number | undefined;
    let silent = 0;
    let frame = 0;

    const tick = () => {
      analyser.getFloatTimeDomainData(samples);
      const heard = detectPitch(samples, context.sampleRate);
      if (heard && heard.clarity >= MIN_CLARITY) {
        silent = 0;
        recent.push(heard.frequency);
        if (recent.length > WINDOW) recent.shift();
        smoothed = smoothFrequency(smoothed, median(recent), SMOOTHING);
        const next = nearestNote(smoothed, note);
        note = next.midi;
        setReading(next);
        onReadingRef.current?.(next);
      } else if (++silent === SILENT_FRAMES) {
        recent.length = 0;
        smoothed = null;
        note = undefined;
        setReading(null);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    stopRef.current = () => {
      cancelAnimationFrame(frame);
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
    };
    setStatus("listening");
  }, []);

  // Release the microphone when leaving the page.
  useEffect(() => () => stopRef.current?.(), []);

  return { status, reading, start, stop };
}
