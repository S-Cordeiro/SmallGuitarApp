import { fretWindow, scalePositions } from "@/lib/fretboard";
import { noteName } from "@/lib/tunings";
import { Fretboard } from "./Fretboard";

/** All positions of a scale, two per row. */
export function ScaleSheet({
  name,
  rootPc,
  intervals,
  perString,
}: {
  name: string;
  rootPc: number;
  intervals: readonly number[];
  perString: number;
}) {
  const root = noteName(rootPc);
  return (
    <>
      <p className="text-sm text-fg/75">
        {name} de {root.french} ({root.letter}) : les {root.letter} sont en orange. Mêmes formes
        dans toutes les tonalités : décale-les sur le manche.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {scalePositions(rootPc, intervals, perString).map((dots, index) => {
          const { from, to } = fretWindow(dots, 5);
          return (
            <figure key={index}>
              <figcaption className="mb-1 text-sm font-semibold">Position {index + 1}</figcaption>
              <Fretboard dots={dots} from={from} to={to} label={`${name}, position ${index + 1}`} />
            </figure>
          );
        })}
      </div>
    </>
  );
}
