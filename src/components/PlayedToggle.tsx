"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setPlayedToday } from "@/actions/practice";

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
    <div className="flex shrink-0 flex-col items-end">
      {/* The label only enlarges the touch area around the checkbox. */}
      <label className="-m-2 flex h-11 w-11 cursor-pointer items-center justify-center">
        <input
          type="checkbox"
          aria-label="Joué aujourd'hui"
          checked={optimisticPlayed}
          onChange={(event) => toggle(event.target.checked)}
          className="h-7 w-7 cursor-pointer accent-turquoise"
        />
      </label>
      {error && (
        <p role="alert" className="mt-1 max-w-32 text-right text-xs text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
