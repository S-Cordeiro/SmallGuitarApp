"use client";

import { useCallback, useRef, useState } from "react";
import {
  chordName,
  randomTriadChallenge,
  triadProgress,
  type TriadChallenge,
  type TriadQuality,
} from "@/lib/triads";
import { noteName } from "@/lib/tunings";
import { Button } from "../ui/Button";
import { usePitch, type NoteReading } from "../tuner/usePitch";
import { ChordPrompt } from "./ChordPrompt";
import { SharpsToggle } from "./SharpsToggle";

const TOLERANCE_CENTS = 40;
const NEXT_DELAY_MS = 1200;

/** Mini game: shows a triad to play note by note, listens, then gives the next one. */
export function ChordGame({ quality }: { quality: TriadQuality }) {
  const [challenge, setChallenge] = useState<TriadChallenge | null>(null);
  const [heard, setHeard] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const state = useRef<{ challenge: TriadChallenge | null; heard: number[]; done: boolean }>({
    challenge: null,
    heard: [],
    done: false,
  });
  const [withSharps, setWithSharps] = useState(false);
  // Read when picking the next chord, from the microphone callback too.
  const sharpsRef = useRef(false);

  function toggleSharps(checked: boolean) {
    sharpsRef.current = checked;
    setWithSharps(checked);
  }

  const next = useCallback(() => {
    const fresh = randomTriadChallenge(quality, sharpsRef.current);
    state.current = { challenge: fresh, heard: [], done: false };
    setChallenge(fresh);
    setHeard([]);
  }, [quality]);

  const handleReading = useCallback(
    (reading: NoteReading) => {
      const { challenge: current, heard: notes, done } = state.current;
      if (!current || done || Math.abs(reading.cents) > TOLERANCE_CENTS) return;
      if (notes.includes(reading.midi)) return;
      if (!current.voicings.some((voicing) => voicing.includes(reading.midi))) return;
      const updated = [...notes, reading.midi];
      state.current.heard = updated;
      setHeard(updated);
      if (triadProgress(updated, current.voicings) === 3) {
        state.current.done = true;
        setScore((s) => s + 1);
        setTimeout(next, NEXT_DELAY_MS);
      }
    },
    [next],
  );

  const { status, reading, start, stop } = usePitch(handleReading);
  const playing = status === "listening" && challenge !== null;
  const found = challenge ? triadProgress(heard, challenge.voicings) : 0;

  if (!playing || !challenge) {
    return (
      <div className="rounded-2xl bg-sunken p-4 text-center ring-1 ring-fg/10">
        <h3 className="font-bold">Mini-jeu : joue l&apos;accord</h3>
        <p className="mt-2 text-sm text-fg/70">
          Le schéma montre les 3 cordes à utiliser (en gras) et la fondamentale de la triade sur
          l&apos;une d&apos;elles. Égrène les 3 notes une par une.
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
            next();
            void start();
          }}
        >
          Commencer
        </Button>
      </div>
    );
  }

  const name = chordName(challenge.rootPc, challenge.quality);
  const hintString = challenge.strings[challenge.hintPosition] ?? 0;
  return (
    <div className="rounded-2xl bg-sunken p-4 text-center ring-1 ring-fg/10">
      <p className="text-sm font-semibold text-fg/70">
        Triade {challenge.quality === "major" ? "majeure" : "mineure"}
      </p>
      <ChordPrompt
        strings={challenge.strings}
        hintString={hintString}
        hintPc={challenge.rootPc}
        label={`${name.french}, fondamentale ${noteName(challenge.rootPc).letter} sur la corde ${6 - hintString}`}
      />
      <div className="mt-2 flex justify-center gap-2" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`h-4 w-4 rounded-full ${i < found ? "bg-turquoise" : "bg-fg/15"}`}
          />
        ))}
      </div>
      <p className="mt-2 text-sm text-fg/70" role="status">
        {found === 3
          ? "Bravo !"
          : reading
            ? `Entendu : ${noteName(reading.midi).letter}`
            : "J'écoute…"}{" "}
        · {score} réussi{score > 1 ? "s" : ""}
      </p>
      <SharpsToggle checked={withSharps} onChange={toggleSharps} />
      <div className="mt-2 flex gap-2">
        <Button type="button" variant="secondary" className="flex-1" onClick={next}>
          Passer
        </Button>
        <Button type="button" variant="secondary" className="flex-1" onClick={stop}>
          Arrêter
        </Button>
      </div>
    </div>
  );
}
