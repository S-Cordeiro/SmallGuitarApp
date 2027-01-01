import { noteName, STANDARD_TUNING } from "@/lib/tunings";

const WIDTH = 240;
const GAP = 22;
const TOP = 14;
const LEFT = 26;

/** The 6 strings, the 3 to play in bold, and one note to put on one of them. */
export function ChordPrompt({
  strings,
  hintString,
  hintPc,
  label,
}: {
  strings: readonly number[];
  hintString: number;
  hintPc: number;
  label: string;
}) {
  const y = (string: number) => TOP + (5 - string) * GAP;
  const height = TOP * 2 + 5 * GAP;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label={label}
      className="mx-auto w-full max-w-xs"
    >
      {STANDARD_TUNING.map((midi, string) => {
        const active = strings.includes(string);
        return (
          <g key={string}>
            <text
              x={LEFT - 10}
              y={y(string)}
              dy="0.35em"
              textAnchor="end"
              className={`text-[11px] ${active ? "fill-fg font-bold" : "fill-fg/40"}`}
            >
              {noteName(midi).letter}
            </text>
            <line
              x1={LEFT}
              x2={WIDTH - 8}
              y1={y(string)}
              y2={y(string)}
              className={active ? "stroke-fg" : "stroke-fg/20"}
              strokeWidth={active ? 4 : 1}
              strokeLinecap="round"
            />
          </g>
        );
      })}
      <circle cx={(LEFT + WIDTH) / 2} cy={y(hintString)} r={11} className="fill-terracotta" />
      <text
        x={(LEFT + WIDTH) / 2}
        y={y(hintString)}
        dy="0.35em"
        textAnchor="middle"
        className="fill-maroon text-[10px] font-bold"
      >
        {noteName(hintPc).letter}
      </text>
    </svg>
  );
}
