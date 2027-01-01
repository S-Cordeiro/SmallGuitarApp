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
  triggerAriaLabel,
}: {
  song?: Song;
  status: SongStatus;
  tagSuggestions: string[];
  triggerLabel: React.ReactNode;
  /** Needed when the trigger shows only an icon. */
  triggerAriaLabel?: string;
  title: string;
  variant?: "primary" | "secondary" | "subtle";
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
        aria-label={triggerAriaLabel}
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
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-surface p-5 text-fg"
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
