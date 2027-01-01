import type { Metadata } from "next";
import { Fretboard } from "@/components/memo/Fretboard";
import { NoteGame } from "@/components/memo/NoteGame";
import { ScaleSheet } from "@/components/memo/ScaleSheet";
import { Sheet } from "@/components/memo/Sheet";
import { TriadSheet } from "@/components/memo/TriadSheet";
import { PageHeader } from "@/components/ui/Section";
import { MAJOR_SCALE, naturalNotes, PENTATONIC_MINOR } from "@/lib/fretboard";

export const metadata: Metadata = { title: "Mémo" };

const A = 9;
const C = 0;
const G = 7;

export default function MemoPage() {
  return (
    <>
      <PageHeader title="Mémo" />
      <Sheet title="Gamme pentatonique" accent="terracotta">
        <ScaleSheet
          name="Pentatonique mineure"
          rootPc={A}
          intervals={PENTATONIC_MINOR}
          perString={2}
        />
      </Sheet>
      <Sheet title="Gamme majeure" accent="turquoise">
        <ScaleSheet
          name="Gamme majeure (3 notes par corde)"
          rootPc={G}
          intervals={MAJOR_SCALE}
          perString={3}
        />
      </Sheet>
      <Sheet title="Notes sur le manche" accent="sand">
        <p className="text-sm text-fg/75">
          Notes naturelles jusqu&apos;à la case 12 (ensuite, tout recommence). Entre deux notes
          espacées de deux cases se trouve un dièse (♯). Pas de dièse entre E et F, ni entre B et C.
        </p>
        <Fretboard
          dots={naturalNotes(12)}
          from={0}
          to={12}
          label="Notes naturelles sur le manche"
        />
        <NoteGame />
      </Sheet>
      <Sheet title="Triades majeures" accent="terracotta">
        <TriadSheet rootPc={C} quality="major" />
      </Sheet>
      <Sheet title="Triades mineures" accent="turquoise">
        <TriadSheet rootPc={A} quality="minor" />
      </Sheet>
    </>
  );
}
