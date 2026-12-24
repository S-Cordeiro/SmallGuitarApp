import type { AuthorizedUser } from "@/lib/auth";
import { SONG_COLUMNS, type Song, type SongStatus } from "@/types/database";

export async function getSongs({ supabase }: AuthorizedUser, status: SongStatus): Promise<Song[]> {
  const { data, error } = await supabase
    .from("songs")
    .select(SONG_COLUMNS)
    .eq("status", status)
    .order("title", { ascending: true });
  if (error) throw new Error(`Lecture des morceaux impossible : ${error.message}`);
  return data;
}

/** Every tag used on any song, sorted alphabetically (for suggestions). */
export async function getAllTags({ supabase }: AuthorizedUser): Promise<string[]> {
  const { data, error } = await supabase.from("songs").select("tags");
  if (error) throw new Error(`Lecture des tags impossible : ${error.message}`);
  const tags = new Set(data.flatMap((row) => row.tags));
  return [...tags].sort((a, b) => a.localeCompare(b, "fr"));
}
