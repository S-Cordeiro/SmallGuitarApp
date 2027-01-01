import type { Song } from "@/types/database";
import { KnownToggle } from "./KnownToggle";
import { SongActions } from "./SongActions";
import { SongCard } from "./SongCard";
import { SongDialog } from "./SongDialog";
import { EmptyState, Section } from "./ui/Section";

export function LearningSection({
  songs,
  tagSuggestions,
}: {
  songs: Song[];
  tagSuggestions: string[];
}) {
  return (
    <Section
      title="En cours"
      accent="turquoise"
      action={
        <SongDialog
          status="learning"
          tagSuggestions={tagSuggestions}
          triggerLabel="+ Ajouter"
          title="Nouveau morceau à apprendre"
        />
      }
    >
      {songs.length === 0 ? (
        <EmptyState>Aucun morceau en cours. Ajoute celui que tu veux apprendre !</EmptyState>
      ) : (
        <ul className="space-y-3">
          {songs.map((song) => (
            <li key={song.id}>
              <SongCard song={song} compact inlineLinks top={<KnownToggle songId={song.id} />}>
                <SongActions song={song} tagSuggestions={tagSuggestions} />
              </SongCard>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
