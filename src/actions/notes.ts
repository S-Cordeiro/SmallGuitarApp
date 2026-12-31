"use server";

import { revalidatePath } from "next/cache";
import { requireUser, UNAUTHORIZED_MESSAGE } from "@/lib/auth";
import { MAX_NOTES_LENGTH } from "@/lib/notes";
import type { ActionResult } from "./songs";

export async function saveNotes(content: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: UNAUTHORIZED_MESSAGE };
  if (typeof content !== "string" || content.length > MAX_NOTES_LENGTH) {
    return { ok: false, error: `Les notes sont limitées à ${MAX_NOTES_LENGTH} caractères.` };
  }

  const { error } = await user.supabase
    .from("notes")
    .upsert({ user_id: user.userId, content }, { onConflict: "user_id" });
  if (error) return { ok: false, error: "Enregistrement des notes impossible." };
  revalidatePath("/");
  return { ok: true };
}
