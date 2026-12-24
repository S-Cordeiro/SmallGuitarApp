"use server";

import { revalidatePath } from "next/cache";
import { requireUser, UNAUTHORIZED_MESSAGE } from "@/lib/auth";
import { parseSongInput } from "@/lib/song-input";
import type { SongStatus } from "@/types/database";

export type ActionResult = { ok: true } | { ok: false; error: string };

const SAVE_ERROR = "L'enregistrement a échoué. Réessaie dans un instant.";

function refreshPages() {
  revalidatePath("/");
  revalidatePath("/bibliotheque");
}

function readStatus(formData: FormData): SongStatus {
  return formData.get("status") === "known" ? "known" : "learning";
}

/** Creates a song (when "id" is empty) or updates it. Used with useActionState. */
export async function saveSong(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: UNAUTHORIZED_MESSAGE };

  const parsed = parseSongInput(formData);
  if (!parsed.ok) return parsed;

  const id = formData.get("id");
  if (typeof id === "string" && id) {
    const { error } = await user.supabase.from("songs").update(parsed.value).eq("id", id);
    if (error) return { ok: false, error: SAVE_ERROR };
  } else {
    const status = readStatus(formData);
    const learnedAt = status === "known" ? new Date().toISOString() : null;
    const { error } = await user.supabase
      .from("songs")
      .insert({ ...parsed.value, status, learned_at: learnedAt });
    if (error) return { ok: false, error: SAVE_ERROR };
  }

  refreshPages();
  return { ok: true };
}

export async function deleteSong(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: UNAUTHORIZED_MESSAGE };

  const { error } = await user.supabase.from("songs").delete().eq("id", id);
  if (error) return { ok: false, error: "La suppression a échoué. Réessaie dans un instant." };

  refreshPages();
  return { ok: true };
}

/** "Je le connais !": moves a song from learning to the library. */
export async function markSongKnown(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: UNAUTHORIZED_MESSAGE };

  const { error } = await user.supabase
    .from("songs")
    .update({ status: "known", learned_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "learning");
  if (error) return { ok: false, error: SAVE_ERROR };

  refreshPages();
  return { ok: true };
}
