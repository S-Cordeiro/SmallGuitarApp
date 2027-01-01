"use client";

import { useId, useOptimistic, useState, useTransition } from "react";
import { setPlayedToday } from "@/actions/practice";

export function PlayedToggle({ songId, played }: { songId: string; played: boolean }) {
  const id = useId();
  const [optimisticPlayed, setOptimisticPlayed] = useOptimistic(played);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(next: boolean) {
    setError(null);
    startTransition(async () => {
      setOptimisticPlayed(next);
      const result = await setPlayedToday(songId, next);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 font-medium ${
          optimisticPlayed ? "bg-turquoise text-ink" : "bg-fg/10"
        }`}
      >
        <input
          id={id}
          type="checkbox"
          checked={optimisticPlayed}
          onChange={(event) => toggle(event.target.checked)}
          className="h-6 w-6 accent-ink"
        />
        Joué aujourd&apos;hui
      </label>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
