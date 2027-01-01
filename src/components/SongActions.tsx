"use client";

import { useState, useTransition } from "react";
import { deleteSong } from "@/actions/songs";
import type { Song } from "@/types/database";
import { SongDialog } from "./SongDialog";
import { Button } from "./ui/Button";
import { Icon } from "./ui/Icon";

/** Small edit / delete icon buttons. */
export function SongActions({ song, tagSuggestions }: { song: Song; tagSuggestions: string[] }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function remove() {
    if (!window.confirm(`Supprimer « ${song.title} » ? Son historique sera aussi effacé.`)) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteSong(song.id);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <>
      <div className="ml-auto flex">
        <SongDialog
          song={song}
          status={song.status}
          tagSuggestions={tagSuggestions}
          triggerLabel={<Icon name="pencil" />}
          triggerAriaLabel={`Modifier « ${song.title} »`}
          title="Modifier le morceau"
          variant="subtle"
        />
        <Button
          type="button"
          variant="subtle"
          disabled={pending}
          aria-label={`Supprimer « ${song.title} »`}
          onClick={remove}
        >
          <Icon name="trash" />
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
