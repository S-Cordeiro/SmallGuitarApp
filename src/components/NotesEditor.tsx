"use client";

import { useEffect, useRef, useState } from "react";
import { saveNotes } from "@/actions/notes";
import { linkify } from "@/lib/linkify";
import { MAX_NOTES_LENGTH } from "@/lib/notes";
import { Button } from "./ui/Button";
import { inputClasses } from "./ui/TextField";

const SAVE_DELAY_MS = 800;

type SaveStatus = "idle" | "saving" | "saved" | "error";

const STATUS_TEXT: Record<SaveStatus, string> = {
  idle: "",
  saving: "Enregistrement…",
  saved: "Enregistré",
  error: "Échec de l'enregistrement",
};

export function NotesEditor({ initial }: { initial: string }) {
  const [content, setContent] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(initial);

  // Clear the pending timer when leaving the page.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function save(value: string) {
    setStatus("saving");
    const result = await saveNotes(value);
    // Ignore the answer if the text changed again in the meantime.
    if (latest.current === value) setStatus(result.ok ? "saved" : "error");
  }

  function handleChange(value: string) {
    setContent(value);
    latest.current = value;
    setStatus("idle");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void save(value), SAVE_DELAY_MS);
  }

  function finishEditing() {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
      void save(content);
    }
    setEditing(false);
  }

  return (
    <div>
      {editing ? (
        <textarea
          aria-label="Notes"
          value={content}
          maxLength={MAX_NOTES_LENGTH}
          autoFocus
          rows={10}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="Ce que je veux apprendre ensuite, mes cours, des techniques, des liens…"
          className={`${inputClasses} min-h-48 py-2 leading-relaxed`}
        />
      ) : (
        <div className="min-h-24 rounded-2xl bg-sunken p-4 leading-relaxed break-words whitespace-pre-wrap ring-1 ring-fg/10">
          {content.trim() ? (
            linkify(content).map((segment, index) =>
              segment.type === "link" ? (
                <a
                  key={index}
                  href={segment.value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline decoration-terracotta decoration-2 underline-offset-2"
                >
                  {segment.value}
                </a>
              ) : (
                <span key={index}>{segment.value}</span>
              ),
            )
          ) : (
            <span className="text-fg/65">
              Rien pour l&apos;instant. Note ici ce que tu veux apprendre ensuite et tes ressources.
            </span>
          )}
        </div>
      )}
      <div className="mt-2 flex items-center justify-between gap-3">
        <p
          role="status"
          className={`text-sm ${status === "error" ? "text-red-700 dark:text-red-400" : "text-fg/65"}`}
        >
          {STATUS_TEXT[status]}
        </p>
        <Button
          type="button"
          variant="secondary"
          onClick={() => (editing ? finishEditing() : setEditing(true))}
        >
          {editing ? "Terminé" : "Modifier"}
        </Button>
      </div>
    </div>
  );
}
