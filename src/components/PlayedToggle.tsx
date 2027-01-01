"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setPlayedToday } from "@/actions/practice";
import { CornerCheckbox } from "./ui/CornerCheckbox";

export function PlayedToggle({
  songId,
  played,
  onSaved,
}: {
  songId: string;
  played: boolean;
  onSaved?: (played: boolean) => void;
}) {
  const [optimisticPlayed, setOptimisticPlayed] = useOptimistic(played);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(next: boolean) {
    setError(null);
    startTransition(async () => {
      setOptimisticPlayed(next);
      const result = await setPlayedToday(songId, next);
      if (result.ok) onSaved?.(next);
      else setError(result.error);
    });
  }

  return (
    <CornerCheckbox
      label="Joué aujourd'hui"
      checked={optimisticPlayed}
      onChange={toggle}
      error={error}
    />
  );
}
