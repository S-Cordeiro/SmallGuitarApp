"use client";

import { useState } from "react";
import { closestString, noteName, TUNINGS } from "@/lib/tunings";
import { Button } from "../ui/Button";
import { TunerGauge } from "./TunerGauge";
import { usePitch } from "./usePitch";

const MESSAGES = {
  unsupported: "Ton navigateur ne permet pas d'utiliser le micro.",
  denied:
    "Accès au micro refusé. Autorise-le dans les réglages de l'iPhone (Safari › Micro), puis réessaie.",
};

export function Tuner() {
  const [tuningId, setTuningId] = useState<string>(TUNINGS[0].id);
  const tuning = TUNINGS.find((t) => t.id === tuningId) ?? TUNINGS[0];
  const { status, frequency, start, stop } = usePitch();
  const reading = frequency ? closestString(frequency, tuning.notes) : null;
  const listening = status === "listening";

  return (
    <div className="space-y-6">
      <div className="flex gap-2" role="group" aria-label="Accordage">
        {TUNINGS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={t.id === tuning.id}
            onClick={() => setTuningId(t.id)}
            className={`min-h-11 flex-1 rounded-full px-3 text-sm font-semibold ${
              t.id === tuning.id ? "bg-primary text-on-primary" : "bg-fg/10 text-fg"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <TunerGauge
        note={reading ? noteName(tuning.notes[reading.index] ?? 0) : null}
        cents={reading?.cents ?? null}
        listening={listening}
      />

      <ul className="flex justify-between gap-2" aria-label="Cordes">
        {tuning.notes.map((midi, index) => (
          <li
            key={index}
            className={`flex h-12 flex-1 items-center justify-center rounded-xl text-lg font-bold transition-colors ${
              reading?.index === index ? "bg-turquoise text-ink" : "bg-fg/10 text-fg/70"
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
