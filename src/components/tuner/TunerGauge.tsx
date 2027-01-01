const IN_TUNE_CENTS = 5;
const RANGE_CENTS = 50;
const MAX_ANGLE = 60; // degrees either side of the center
const CENTER = { x: 100, y: 112 };
const RADIUS = 92;

const angleFor = (cents: number) => (cents / RANGE_CENTS) * MAX_ANGLE;

function pointAt(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return { x: CENTER.x + radius * Math.sin(rad), y: CENTER.y - radius * Math.cos(rad) };
}

function arc(fromAngle: number, toAngle: number, radius: number) {
  const a = pointAt(fromAngle, radius);
  const b = pointAt(toAngle, radius);
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 0 1 ${b.x} ${b.y}`;
}

const TICKS = Array.from({ length: 11 }, (_, i) => -RANGE_CENTS + i * 10);

/** Needle meter from -50 to +50 cents, like a classic tuner. */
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

  let hint = listening ? "Joue une corde…" : "Appuie sur « Démarrer »";
  if (cents !== null) {
    hint = inTune ? "Juste !" : cents < 0 ? "Trop bas, resserre" : "Trop haut, desserre";
  }

  return (
    <div
      className={`rounded-3xl p-5 text-center shadow-sm ring-1 ring-fg/10 transition-colors ${
        inTune ? "bg-turquoise/20" : "bg-surface"
      }`}
    >
      <svg viewBox="0 0 200 122" aria-hidden="true" className="mx-auto w-full max-w-sm">
        <path
          d={arc(-MAX_ANGLE, MAX_ANGLE, RADIUS)}
          className="fill-none stroke-fg/15"
          strokeWidth={6}
        />
        <path
          d={arc(angleFor(-IN_TUNE_CENTS), angleFor(IN_TUNE_CENTS), RADIUS)}
          className="fill-none stroke-turquoise"
          strokeWidth={10}
        />
        {TICKS.map((tick) => {
          const major = tick % 50 === 0;
          const outer = pointAt(angleFor(tick), RADIUS - 8);
          const inner = pointAt(angleFor(tick), RADIUS - (major ? 20 : 14));
          return (
            <line
              key={tick}
              x1={outer.x}
              y1={outer.y}
              x2={inner.x}
              y2={inner.y}
              className="stroke-fg/40"
              strokeWidth={major ? 2.5 : 1.5}
              strokeLinecap="round"
            />
          );
        })}
        <g
          style={{
            transform: `rotate(${angleFor(clamped)}deg)`,
            transformOrigin: `${CENTER.x}px ${CENTER.y}px`,
            transition: "transform 120ms ease-out",
            opacity: cents === null ? 0.2 : 1,
          }}
        >
          <line
            x1={CENTER.x}
            y1={CENTER.y}
            x2={CENTER.x}
            y2={CENTER.y - RADIUS + 4}
            className={inTune ? "stroke-turquoise" : "stroke-terracotta"}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </g>
        <circle cx={CENTER.x} cy={CENTER.y} r={7} className="fill-fg" />
      </svg>

      <p
        className={`-mt-2 text-6xl font-bold transition-colors ${note ? "text-fg" : "text-fg/25"}`}
      >
        {note?.letter ?? "–"}
      </p>
      <p className="mt-1 h-6 text-fg/70">
        {note &&
          cents !== null &&
          `${note.french} · ${cents > 0 ? "+" : ""}${Math.round(cents)} cents`}
      </p>
      <p
        role="status"
        className={`mx-auto mt-3 w-fit rounded-full px-4 py-1 text-lg font-semibold ${
          inTune ? "bg-turquoise text-ink" : ""
        }`}
      >
        {hint}
      </p>
    </div>
  );
}
