import type { FretDot } from "@/lib/fretboard";

const CELL_W = 30;
const STRING_GAP = 20;
const LEFT = 6;
const TOP = 12;
const BOTTOM = 20;

/** Fretboard diagram, high E string on top (like a tab). */
export function Fretboard({
  dots,
  from,
  to,
  label,
}: {
  dots: FretDot[];
  from: number;
  to: number;
  /** Describes the diagram for screen readers. */
  label: string;
}) {
  const cells = to - from + 1;
  const width = LEFT * 2 + cells * CELL_W;
  const height = TOP + 5 * STRING_GAP + BOTTOM;
  const x = (fret: number) => LEFT + (fret - from + 0.5) * CELL_W;
  const y = (string: number) => TOP + (5 - string) * STRING_GAP;
  const radius = Math.min(CELL_W, STRING_GAP) * 0.45;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="w-full">
      {[0, 1, 2, 3, 4, 5].map((string) => (
        <line
          key={string}
          x1={LEFT}
          x2={width - LEFT}
          y1={y(string)}
          y2={y(string)}
          className="stroke-fg/35"
          strokeWidth={string < 3 ? 1.4 : 0.9}
        />
      ))}
      {Array.from({ length: cells + 1 }, (_, i) => {
        const isNut = from === 0 && i === 1;
        if (from === 0 && i === 0) return null; // open strings have no wire before them
        return (
          <line
            key={i}
            x1={LEFT + i * CELL_W}
            x2={LEFT + i * CELL_W}
            y1={y(5)}
            y2={y(0)}
            className={isNut ? "stroke-fg" : "stroke-fg/30"}
            strokeWidth={isNut ? 3.5 : 1}
          />
        );
      })}
      {Array.from({ length: cells }, (_, i) => from + i)
        .filter((fret) => fret > 0)
        .map((fret) => (
          <text
            key={fret}
            x={x(fret)}
            y={height - 5}
            textAnchor="middle"
            className={`text-[10px] ${[3, 5, 7, 9, 12, 15, 17].includes(fret) ? "fill-fg font-bold" : "fill-fg/50"}`}
          >
            {fret}
          </text>
        ))}
      {dots.map((dot) => (
        <g key={`${dot.string}-${dot.fret}`}>
          <circle
            cx={x(dot.fret)}
            cy={y(dot.string)}
            r={radius}
            className={dot.root ? "fill-terracotta" : dot.sharp ? "fill-turquoise" : "fill-fg"}
          />
          <text
            x={x(dot.fret)}
            y={y(dot.string)}
            dy="0.35em"
            textAnchor="middle"
            className={`font-bold ${dot.label.length > 1 ? "text-[7.5px]" : "text-[9px]"} ${
              dot.root ? "fill-maroon" : dot.sharp ? "fill-ink" : "fill-surface"
            }`}
          >
            {dot.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
