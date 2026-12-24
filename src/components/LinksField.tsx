"use client";

import { useState } from "react";
import { MAX_LINKS } from "@/lib/song-input";
import { Button } from "./ui/Button";
import { inputClasses } from "./ui/TextField";

export function LinksField({ initial }: { initial: string[] }) {
  const [links, setLinks] = useState(initial.length > 0 ? initial : [""]);

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 text-sm font-medium">Liens (tab, vidéo…)</legend>
      {links.map((link, index) => (
        <div key={index} className="flex gap-2">
          <input
            name="link"
            type="text"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            placeholder="https://www.songsterr.com/…"
            aria-label={`Lien ${index + 1}`}
            value={link}
            onChange={(event) =>
              setLinks(links.map((value, i) => (i === index ? event.target.value : value)))
            }
            className={inputClasses}
          />
          <Button
            type="button"
            variant="ghost"
            aria-label={`Retirer le lien ${index + 1}`}
            onClick={() => setLinks(links.length > 1 ? links.filter((_, i) => i !== index) : [""])}
          >
            ✕
          </Button>
        </div>
      ))}
      {links.length < MAX_LINKS && (
        <Button type="button" variant="secondary" onClick={() => setLinks([...links, ""])}>
          + Ajouter un lien
        </Button>
      )}
    </fieldset>
  );
}
