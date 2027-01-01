"use client";

import { noteName } from "@/lib/tunings";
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
  const { status, reading, start, stop } = usePitch();
  const listening = status === "listening";

  return (
    <div className="space-y-6">
      <TunerGauge
        note={reading ? noteName(reading.midi) : null}
        cents={reading?.cents ?? null}
        listening={listening}
      />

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
