"use client";

import { useOptimistic, useState, useTransition } from "react";
import { markSongKnown } from "@/actions/songs";
import { CornerCheckbox } from "./ui/CornerCheckbox";

/** Checking it moves a song being learned to the library. */
export function KnownToggle({ songId }: { songId: string }) {
  const [checked, setChecked] = useOptimistic(false);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function markKnown(next: boolean) {
    if (!next) return;
    setError(null);
    startTransition(async () => {
      setChecked(true);
      const result = await markSongKnown(songId);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <CornerCheckbox label="Je le connais !" checked={checked} onChange={markKnown} error={error} />
  );
}
