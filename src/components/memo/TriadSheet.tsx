import { fretWindow } from "@/lib/fretboard";
import { INVERSION_NAMES, triadShapes, type TriadQuality } from "@/lib/triads";
import { ChordGame } from "./ChordGame";
import { noteName, STANDARD_TUNING } from "@/lib/tunings";
import { Fretboard } from "./Fretboard";

const stringName = (string: number) => noteName(STANDARD_TUNING[string] ?? 0).french;

/** The 3 inversions of a triad on each group of three adjacent strings. */
export function TriadSheet({ rootPc, quality }: { rootPc: number; quality: TriadQuality }) {
  const chord = `${noteName(rootPc).letter}${quality === "minor" ? "m" : ""}`;
  return (
    <>
      <p className="text-sm text-fg/75">
        Accord de {chord} : R = fondamentale ({noteName(rootPc).letter}, en orange),{" "}
        {quality === "minor" ? "♭3 = tierce mineure" : "3 = tierce majeure"}, 5 = quinte. Mêmes
        formes pour tous les accords : décale-les sur le manche.
      </p>
      {triadShapes(rootPc, quality).map(({ strings, shapes }) => (
        <section key={strings.join()}>
          <h3 className="mb-1 font-semibold">
            Cordes {strings.map(stringName).join(" – ")} ({strings.map((s) => 6 - s).join("-")})
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {shapes.map(({ inversion, dots }) => {
              const { from, to } = fretWindow(dots, 4);
              return (
                <figure key={inversion}>
                  <Fretboard
                    dots={dots}
                    from={from}
                    to={to}
                    label={`${chord}, ${INVERSION_NAMES[inversion]}`}
                  />
                  <figcaption className="text-center text-xs text-fg/70">
                    {INVERSION_NAMES[inversion]}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      ))}
      <ChordGame quality={quality} />
    </>
  );
}
