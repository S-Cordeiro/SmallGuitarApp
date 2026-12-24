import Link from "next/link";
import type { DailySong } from "@/data/daily";
import { PlayedToggle } from "./PlayedToggle";
import { SongCard } from "./SongCard";
import { EmptyState, Section } from "./ui/Section";

export function DailySongs({ songs }: { songs: DailySong[] }) {
  return (
    <Section title="Morceaux du jour">
      {songs.length > 0 && (
        <ul className="space-y-3">
          {songs.map((song) => (
            <li key={song.id}>
              <SongCard song={song}>
                <PlayedToggle songId={song.id} played={song.playedToday} />
              </SongCard>
            </li>
          ))}
        </ul>
      )}
      {songs.length < 2 && (
        <div className={songs.length > 0 ? "mt-3" : ""}>
          <EmptyState>
            {songs.length === 0
              ? "Ta bibliothèque est vide. Ajoute les morceaux que tu connais pour avoir des morceaux du jour !"
              : "Ajoute d'autres morceaux à ta bibliothèque pour varier les tirages !"}{" "}
            <Link
              href="/bibliotheque"
              className="font-semibold text-amber-700 underline dark:text-amber-500"
            >
              Aller à la bibliothèque
            </Link>
          </EmptyState>
        </div>
      )}
    </Section>
  );
}
