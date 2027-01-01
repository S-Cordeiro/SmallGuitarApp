"use client";

import { nearestNote, noteName, STANDARD_TUNING } from "@/lib/tunings";
import { Button } from "../ui/Button";
import { TunerGauge } from "./TunerGauge";
import { usePitch } from "./usePitch";

const MESSAGES = {
  unsupported: "Ton navigateur ne permet pas d'utiliser le micro.",
  denied:
    "Accès au micro refusé. Autorise-le dans les réglages de l'iPhone (Safari › Micro), puis réessaie.",
};

/** Chromatic tuner: recognizes the note automatically. */
export function Tuner() {
  const { status, frequency, start, stop } = usePitch();
  const reading = frequency ? nearestNote(frequency) : null;
  const listening = status === "listening";

  return (
    <div className="space-y-6">
      <TunerGauge
        note={reading ? noteName(reading.midi) : null}
        cents={reading?.cents ?? null}
        listening={listening}
      />

      <ul className="flex justify-between gap-2" aria-label="Cordes (accordage standard)">
        {STANDARD_TUNING.map((midi, index) => (
          <li
            key={index}
            className={`flex h-12 flex-1 items-center justify-center rounded-xl text-lg font-bold transition-colors ${
              reading?.midi === midi ? "bg-turquoise text-ink" : "bg-fg/10 text-fg/70"
            }`}
          >
            {noteName(midi).letter}
          </li>
        ))}
      </ul>

      {(status === "denied" || status === "unsupported") && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {MESSAGES[status]}
        </p>
      )}

      <Button
        type="button"
        variant={listening ? "secondary" : "primary"}
        className="w-full"
        onClick={() => (listening ? stop() : void start())}
      >
        {listening ? "Arrêter" : "Démarrer l'accordeur"}
      </Button>
    </div>
  );
}
