"use client";

import { useCallback, useRef, useState } from "react";
import { pitchClass, randomNote } from "@/lib/fretboard";
import { noteName } from "@/lib/tunings";
import { Button } from "../ui/Button";
import { usePitch, type NoteReading } from "../tuner/usePitch";
import { SharpsToggle } from "./SharpsToggle";

/** Played notes further than this from the target (in cents) don't count. */
const TOLERANCE_CENTS = 40;

/** Mini game: shows a note, listens, and gives a new one as soon as it is played. */
export function NoteGame() {
  const [target, setTarget] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const targetRef = useRef<number | null>(null);
  const [withSharps, setWithSharps] = useState(false);
  // Read by the microphone callback, which must not change on every render.
  const sharpsRef = useRef(false);

  function toggleSharps(checked: boolean) {
    sharpsRef.current = checked;
    setWithSharps(checked);
  }

  const next = useCallback((previous: number | null) => {
    const note = randomNote(previous, sharpsRef.current);
    targetRef.current = note;
    setTarget(note);
  }, []);

  const handleReading = useCallback(
    (reading: NoteReading) => {
      const current = targetRef.current;
      if (current === null || pitchClass(reading.midi) !== current) return;
      if (Math.abs(reading.cents) > TOLERANCE_CENTS) return;
      setScore((s) => s + 1);
      next(current);
    },
    [next],
  );

  const { status, reading, start, stop } = usePitch(handleReading);
  const playing = status === "listening" && target !== null;
  const name = target !== null ? noteName(target) : null;

  return (
    <div className="rounded-2xl bg-sunken p-4 text-center ring-1 ring-fg/10">
      <h3 className="font-bold">Mini-jeu : trouve la note</h3>
      {playing && name ? (
        <>
          <p className="mt-3 text-sm text-fg/70">Joue un</p>
          <p className="text-6xl font-bold">{name.letter}</p>
          <p className="text-fg/70">{name.french}</p>
          <p className="mt-3 text-sm text-fg/70" role="status">
            {reading ? `Entendu : ${noteName(reading.midi).letter}` : "J'écoute…"} · {score} trouvée
            {score > 1 ? "s" : ""}
          </p>
          <SharpsToggle checked={withSharps} onChange={toggleSharps} />
          <div className="mt-2 flex gap-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => next(target)}
            >
              Passer
            </Button>
            <Button type="button" variant="secondary" className="flex-1" onClick={stop}>
              Arrêter
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-fg/70">
            Une note s&apos;affiche : joue-la n&apos;importe où sur le manche. Dès qu&apos;elle est
            entendue, une nouvelle note apparaît.
          </p>
          {status === "denied" && (
            <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">
              Accès au micro refusé. Autorise-le dans les réglages de l&apos;iPhone.
            </p>
          )}
          <SharpsToggle checked={withSharps} onChange={toggleSharps} />
          <Button
            type="button"
            className="mt-2 w-full"
            onClick={() => {
              setScore(0);
              next(null);
              void start();
            }}
          >
            Commencer
          </Button>
        </>
      )}
    </div>
  );
}
