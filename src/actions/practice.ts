"use server";

import { revalidatePath } from "next/cache";
import { requireUser, UNAUTHORIZED_MESSAGE } from "@/lib/auth";
import { todayInParis } from "@/lib/dates";
import type { ActionResult } from "./songs";

const UNIQUE_VIOLATION = "23505";

/** Checks or unchecks "Joué aujourd'hui" for a song (today in Paris time). */
export async function setPlayedToday(songId: string, played: boolean): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: UNAUTHORIZED_MESSAGE };

  const today = todayInParis();
  const { error } = played
    ? await user.supabase.from("practice_log").insert({ song_id: songId, played_on: today })
    : await user.supabase
        .from("practice_log")
        .delete()
        .eq("song_id", songId)
        .eq("played_on", today);

  // Already recorded (e.g. double tap): nothing to do.
  if (error && error.code !== UNIQUE_VIOLATION) {
    return { ok: false, error: "Impossible d'enregistrer. Réessaie dans un instant." };
  }

  revalidatePath("/");
  return { ok: true };
}
