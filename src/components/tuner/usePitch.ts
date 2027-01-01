"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { detectPitch } from "@/lib/pitch";

export type MicStatus = "idle" | "listening" | "denied" | "unsupported";

const HISTORY = 3;
/** Frames without a note before the display goes back to "waiting" (~1.5 s). */
const SILENT_FRAMES = 90;
/** A jump bigger than this (in semitones) means a new note: forget the history. */
const NEW_NOTE_SEMITONES = 0.7;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/** Listens to the microphone and returns the note frequency heard (smoothed), or null. */
export function usePitch() {
  const [status, setStatus] = useState<MicStatus>("idle");
  const [frequency, setFrequency] = useState<number | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setFrequency(null);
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
    const analyser = context.createAnalyser();
    analyser.fftSize = 4096;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const history: number[] = [];
    let silent = 0;
    let frame = 0;

    const tick = () => {
      analyser.getFloatTimeDomainData(samples);
      const heard = detectPitch(samples, context.sampleRate);
      if (heard) {
        silent = 0;
        const last = history[history.length - 1];
        if (last && Math.abs(12 * Math.log2(heard / last)) > NEW_NOTE_SEMITONES) {
          history.length = 0;
        }
        history.push(heard);
        if (history.length > HISTORY) history.shift();
        setFrequency(median(history));
      } else if (++silent === SILENT_FRAMES) {
        history.length = 0;
        setFrequency(null);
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

  return { status, frequency, start, stop };
}
