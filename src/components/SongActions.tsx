"use client";

import { useState, useTransition } from "react";
import { deleteSong, markSongKnown } from "@/actions/songs";
import type { Song } from "@/types/database";
import { SongDialog } from "./SongDialog";
import { Button } from "./ui/Button";

const PENCIL = "M4 20h4L19 9l-4-4L4 16zM14 6l4 4";
const TRASH = "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13";

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-5 w-5 fill-none stroke-current stroke-2"
    >
      <path d={path} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Edit / delete buttons (and "Je le connais !" for songs being learned). */
export function SongActions({
  song,
  tagSuggestions,
  compact = false,
}: {
  song: Song;
  tagSuggestions: string[];
  /** Icons instead of words, for small tiles. */
  compact?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <>
      {song.status === "learning" && (
        <Button type="button" disabled={pending} onClick={() => run(() => markSongKnown(song.id))}>
          Je le connais !
        </Button>
      )}
      <div className="ml-auto flex">
        <SongDialog
          song={song}
          status={song.status}
          tagSuggestions={tagSuggestions}
          triggerLabel={compact ? <Icon path={PENCIL} /> : "Modifier"}
          triggerAriaLabel={compact ? `Modifier « ${song.title} »` : undefined}
          title="Modifier le morceau"
          variant="subtle"
        />
        <Button
          type="button"
          variant="subtle"
          disabled={pending}
          aria-label={compact ? `Supprimer « ${song.title} »` : undefined}
          onClick={() => {
            if (window.confirm(`Supprimer « ${song.title} » ? Son historique sera aussi effacé.`)) {
              run(() => deleteSong(song.id));
            }
          }}
        >
          {compact ? <Icon path={TRASH} /> : "Supprimer"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="w-full text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </>
  );
}
