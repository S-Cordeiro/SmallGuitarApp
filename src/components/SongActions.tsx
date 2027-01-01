"use client";

import { useState, useTransition } from "react";
import { deleteSong, markSongKnown } from "@/actions/songs";
import type { Song } from "@/types/database";
import { SongDialog } from "./SongDialog";
import { Button } from "./ui/Button";

/** Edit / delete buttons (and "Je le connais !" for songs being learned). */
export function SongActions({ song, tagSuggestions }: { song: Song; tagSuggestions: string[] }) {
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
          triggerLabel="Modifier"
          title="Modifier le morceau"
          variant="subtle"
        />
        <Button
          type="button"
          variant="subtle"
          disabled={pending}
          onClick={() => {
            if (window.confirm(`Supprimer « ${song.title} » ? Son historique sera aussi effacé.`)) {
              run(() => deleteSong(song.id));
            }
          }}
        >
          Supprimer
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
