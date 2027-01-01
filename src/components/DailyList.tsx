"use client";

import { useEffect, useRef, useState } from "react";
import type { DailySong } from "@/data/daily";
import { PlayedToggle } from "./PlayedToggle";
import { SongCard } from "./SongCard";

const HIDE_DELAY_MS = 5000;
const FADE_MS = 300;

/** Daily songs; a song checked as played fades away after 5 seconds. */
export function DailyList({ songs }: { songs: DailySong[] }) {
  const [hidden, setHidden] = useState(
    () => new Set(songs.filter((s) => s.playedToday).map((s) => s.id)),
  );
  const [fading, setFading] = useState<Set<string>>(new Set());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  function handlePlayed(id: string, played: boolean) {
    clearTimeout(timers.current.get(id));
    setFading((set) => new Set([...set].filter((x) => x !== id)));
    if (!played) return;
    timers.current.set(
      id,
      setTimeout(() => {
        setFading((set) => new Set(set).add(id));
        timers.current.set(
          id,
          setTimeout(() => setHidden((set) => new Set(set).add(id)), FADE_MS),
        );
      }, HIDE_DELAY_MS - FADE_MS),
    );
  }

  const visible = songs.filter((song) => !hidden.has(song.id));

  if (visible.length === 0) {
    return (
      <p className="rounded-2xl bg-turquoise/15 p-4 text-center font-medium">
        Bien joué ! Reviens demain pour de nouveaux morceaux.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {visible.map((song) => (
        <li
          key={song.id}
          className={`transition-opacity duration-300 ${fading.has(song.id) ? "opacity-0" : ""}`}
        >
          <SongCard
            song={song}
            top={
              <PlayedToggle
                songId={song.id}
                played={song.playedToday}
                onSaved={(played) => handlePlayed(song.id, played)}
              />
            }
          />
        </li>
      ))}
    </ul>
  );
}
