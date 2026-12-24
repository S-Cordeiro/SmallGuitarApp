"use client";

import { useState } from "react";
import type { Song } from "@/types/database";
import { SongActions } from "./SongActions";
import { SongCard } from "./SongCard";
import { inputClasses } from "./ui/TextField";
import { EmptyState } from "./ui/Section";

type SortOrder = "title" | "recent";

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Library list with search, tag filter and sort, all done in the browser. */
export function LibraryView({ songs, allTags }: { songs: Song[]; allTags: string[] }) {
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOrder>("title");

  const libraryTags = allTags.filter((tag) => songs.some((song) => song.tags.includes(tag)));
  const search = normalize(query.trim());

  const visible = songs
    .filter((song) => {
      const text = normalize(`${song.title} ${song.artist ?? ""}`);
      return text.includes(search) && selectedTags.every((tag) => song.tags.includes(tag));
    })
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title, "fr", { sensitivity: "base" })
        : b.created_at.localeCompare(a.created_at),
    );

  function toggleTag(tag: string) {
    setSelectedTags((tags) =>
      tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag],
    );
  }

  if (songs.length === 0) {
    return <EmptyState>Ta bibliothèque est vide. Ajoute ton premier morceau !</EmptyState>;
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher un titre ou un artiste"
          aria-label="Rechercher un titre ou un artiste"
          className={inputClasses}
        />
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as SortOrder)}
          aria-label="Trier"
          className={`${inputClasses} w-auto`}
        >
          <option value="title">A → Z</option>
          <option value="recent">Récents</option>
        </select>
      </div>

      {libraryTags.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Filtrer par tag">
          {libraryTags.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => toggleTag(tag)}
                className={`min-h-11 rounded-full px-3 text-sm font-medium ${
                  active
                    ? "bg-amber-600 text-white"
                    : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}

      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {visible.length} morceau{visible.length > 1 ? "x" : ""}
      </p>

      {visible.length === 0 ? (
        <EmptyState>Aucun morceau ne correspond à ta recherche.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {visible.map((song) => (
            <li key={song.id}>
              <SongCard song={song}>
                <SongActions song={song} tagSuggestions={allTags} />
              </SongCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
