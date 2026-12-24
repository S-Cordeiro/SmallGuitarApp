import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { todayInParis } from "@/lib/dates";

/** Downloads every piece of my data as a JSON file. RLS limits reads to my own rows. */
export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { supabase } = user;

  const [songs, practice, picks, notes] = await Promise.all([
    supabase.from("songs").select("*").order("created_at"),
    supabase.from("practice_log").select("*").order("played_on"),
    supabase.from("daily_picks").select("*").order("day").order("position"),
    supabase.from("notes").select("content, updated_at").maybeSingle(),
  ]);

  const error = songs.error ?? practice.error ?? picks.error ?? notes.error;
  if (error) {
    return NextResponse.json({ error: "Export impossible, réessaie plus tard." }, { status: 500 });
  }

  const today = todayInParis();
  const body = {
    exported_at: new Date().toISOString(),
    songs: songs.data,
    practice_log: practice.data,
    daily_picks: picks.data,
    notes: notes.data,
  };

  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="guitare-export-${today}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
