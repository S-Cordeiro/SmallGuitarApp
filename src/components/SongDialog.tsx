"use client";

import { useCallback, useRef, useState } from "react";
import type { Song, SongStatus } from "@/types/database";
import { SongForm } from "./SongForm";
import { Button } from "./ui/Button";

/** A button that opens the add / edit song form in a modal window. */
export function SongDialog({
  song,
  status,
  tagSuggestions,
  triggerLabel,
  title,
  variant = "primary",
}: {
  song?: Song;
  status: SongStatus;
  tagSuggestions: string[];
  triggerLabel: string;
  title: string;
  variant?: "primary" | "secondary";
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Changes on every opening so the form starts fresh.
  const [openCount, setOpenCount] = useState(0);

  const close = useCallback(() => dialogRef.current?.close(), []);

  return (
    <>
      <Button
        type="button"
        variant={variant}
        onClick={() => {
          setOpenCount((count) => count + 1);
          dialogRef.current?.showModal();
        }}
      >
        {triggerLabel}
      </Button>
      <dialog
        ref={dialogRef}
        aria-label={title}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-5 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <h2 className="mb-4 text-xl font-semibold">{title}</h2>
        {openCount > 0 && (
          <SongForm
            key={openCount}
            song={song}
            status={status}
            tagSuggestions={tagSuggestions}
            onDone={close}
          />
        )}
      </dialog>
    </>
  );
}
