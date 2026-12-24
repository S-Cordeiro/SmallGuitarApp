"use client";

import { useId, useState } from "react";
import { MAX_TAGS, normalizeTag } from "@/lib/tags";
import { Button } from "./ui/Button";
import { inputClasses } from "./ui/TextField";

const MAX_SUGGESTIONS = 8;

/** Tag input with chips. Suggests tags already used to avoid duplicates. */
export function TagField({ initial, suggestions }: { initial: string[]; suggestions: string[] }) {
  const [tags, setTags] = useState(initial);
  const [draft, setDraft] = useState("");
  const inputId = useId();

  const query = normalizeTag(draft) ?? "";
  const matches = suggestions
    .filter((tag) => !tags.includes(tag) && tag.includes(query))
    .slice(0, MAX_SUGGESTIONS);

  function addTag(value: string) {
    const tag = normalizeTag(value);
    if (tag && !tags.includes(tag) && tags.length < MAX_TAGS) setTags([...tags, tag]);
    setDraft("");
  }

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium">
        Tags
      </label>
      {tags.map((tag) => (
        <input key={tag} type="hidden" name="tag" value={tag} />
      ))}
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag}>
              <button
                type="button"
                onClick={() => setTags(tags.filter((t) => t !== tag))}
                aria-label={`Retirer le tag ${tag}`}
                className="inline-flex min-h-11 items-center gap-1 rounded-full bg-amber-100 px-3 text-sm font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200"
              >
                {tag} <span aria-hidden="true">✕</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={draft}
          placeholder="open d, blues, acoustique…"
          autoCapitalize="none"
          enterKeyHint="done"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              addTag(draft);
            }
          }}
          className={inputClasses}
        />
        <Button type="button" variant="secondary" onClick={() => addTag(draft)} disabled={!query}>
          Ajouter
        </Button>
      </div>
      {matches.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Tags déjà utilisés">
          {matches.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => addTag(tag)}
              className="min-h-11 rounded-full border border-zinc-300 px-3 text-sm dark:border-zinc-700"
            >
              + {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
