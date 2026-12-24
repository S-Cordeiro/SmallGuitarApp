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
          optimisticPlayed
            ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
            : "bg-zinc-100 dark:bg-zinc-800"
        }`}
      >
        <input
          id={id}
          type="checkbox"
          checked={optimisticPlayed}
          onChange={(event) => toggle(event.target.checked)}
          className="h-6 w-6 accent-emerald-600"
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
