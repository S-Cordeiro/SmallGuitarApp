"use client";

import { useActionState, useEffect } from "react";
import { saveSong } from "@/actions/songs";
import { MAX_ARTIST_LENGTH, MAX_TITLE_LENGTH } from "@/lib/song-input";
import type { Song, SongStatus } from "@/types/database";
import { LinksField } from "./LinksField";
import { TagField } from "./TagField";
import { Button } from "./ui/Button";
import { FormMessage } from "./ui/FormMessage";
import { TextField } from "./ui/TextField";

export function SongForm({
  song,
  status,
  tagSuggestions,
  onDone,
}: {
  song?: Song;
  status: SongStatus;
  tagSuggestions: string[];
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(saveSong, null);

  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="id" value={song?.id ?? ""} />
      <input type="hidden" name="status" value={status} />
      <TextField
        label="Titre (obligatoire)"
        name="title"
        required
        maxLength={MAX_TITLE_LENGTH}
        defaultValue={song?.title}
        autoFocus={!song}
      />
      <TextField
        label="Artiste"
        name="artist"
        maxLength={MAX_ARTIST_LENGTH}
        defaultValue={song?.artist ?? ""}
      />
      <LinksField initial={song?.links ?? []} />
      <TagField initial={song?.tags ?? []} suggestions={tagSuggestions} />
      {state && !state.ok && <FormMessage error={state.error} />}
      <div className="flex gap-2">
        <Button type="button" variant="secondary" className="flex-1" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
