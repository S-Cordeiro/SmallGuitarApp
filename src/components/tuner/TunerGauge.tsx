const IN_TUNE_CENTS = 5;
const RANGE_CENTS = 50;

/** Big note name with a needle showing how far from the target the string is. */
export function TunerGauge({
  note,
  cents,
  listening,
}: {
  note: { letter: string; french: string } | null;
  cents: number | null;
  listening: boolean;
}) {
  const inTune = cents !== null && Math.abs(cents) <= IN_TUNE_CENTS;
  const clamped = Math.max(-RANGE_CENTS, Math.min(RANGE_CENTS, cents ?? 0));
  const position = 50 + (clamped / RANGE_CENTS) * 50;

  let hint = listening ? "Joue une corde…" : "Appuie sur « Démarrer »";
  if (cents !== null)
    hint = inTune ? "Juste !" : cents < 0 ? "Trop bas, resserre" : "Trop haut, desserre";

  return (
    <div className="rounded-3xl bg-surface p-6 text-center shadow-sm ring-1 ring-fg/10">
      <p
        className={`text-7xl font-bold transition-colors ${inTune ? "text-turquoise" : note ? "text-fg" : "text-fg/25"}`}
      >
        {note?.letter ?? "–"}
      </p>
      <p className="mt-1 h-6 text-fg/70">{note?.french}</p>

      <div className="relative mt-6 h-10" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-fg/15" />
        <div className="absolute top-0 left-1/2 h-10 w-0.5 -translate-x-1/2 bg-fg/40" />
        {cents !== null && (
          <div
            className={`absolute top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left] duration-100 ${
              inTune ? "bg-turquoise" : "bg-terracotta"
            }`}
            style={{ left: `${position}%` }}
          />
        )}
      </div>
      <div className="mt-1 flex justify-between text-xs text-fg/60" aria-hidden="true">
        <span>Bas</span>
        <span>Haut</span>
      </div>

      <p role="status" className={`mt-4 text-lg font-semibold ${inTune ? "text-turquoise" : ""}`}>
        {hint}
      </p>
    </div>
  );
}
