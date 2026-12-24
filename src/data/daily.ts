import type { AuthorizedUser } from "@/lib/auth";
import { pickDailySongs } from "@/lib/daily-draw";
import { SONG_COLUMNS, type Song } from "@/types/database";

const DAILY_COUNT = 2;
const UNIQUE_VIOLATION = "23505";

export type DailySong = Song & { playedToday: boolean };

async function readPicks({ supabase }: AuthorizedUser, today: string) {
  const { data, error } = await supabase
    .from("daily_picks")
    .select("position, song_id")
    .eq("day", today)
    .order("position");
  if (error) throw new Error(`Lecture du tirage impossible : ${error.message}`);
  return data;
}

async function readLastPlayed({ supabase }: AuthorizedUser): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from("practice_log")
    .select("song_id, played_on")
    .order("played_on", { ascending: false });
  if (error) throw new Error(`Lecture de l'historique impossible : ${error.message}`);
  const lastPlayed: Record<string, string> = {};
  for (const row of data) lastPlayed[row.song_id] ??= row.played_on;
  return lastPlayed;
}

/**
 * Returns today's songs. The draw is saved in daily_picks so it stays the same all day.
 * Free slots (first visit of the day, deleted song, library that grew) are filled with a new draw.
 */
export async function getDailySongs(user: AuthorizedUser, today: string): Promise<DailySong[]> {
  const { supabase, userId } = user;

  const { data: known, error } = await supabase
    .from("songs")
    .select(SONG_COLUMNS)
    .eq("status", "known");
  if (error) throw new Error(`Lecture de la bibliothèque impossible : ${error.message}`);
  const knownById = new Map(known.map((song) => [song.id, song]));

  let picks = (await readPicks(user, today)).filter((pick) => knownById.has(pick.song_id));
  const wanted = Math.min(DAILY_COUNT, known.length);

  if (picks.length < wanted) {
    const takenIds = new Set(picks.map((pick) => pick.song_id));
    const takenPositions = new Set(picks.map((pick) => pick.position));
    const freePositions = [1, 2].filter((position) => !takenPositions.has(position));

    const newIds = pickDailySongs({
      songs: known.filter((song) => !takenIds.has(song.id)),
      lastPlayed: await readLastPlayed(user),
      today,
      seed: `${userId}:${today}:${picks.length}`,
      count: wanted - picks.length,
    });

    const rows = newIds.flatMap((songId, index) => {
      const position = freePositions[index];
      return position === undefined ? [] : [{ day: today, position, song_id: songId }];
    });
    const { error: insertError } = await supabase.from("daily_picks").insert(rows);
    // If another request saved its draw at the same time, keep that one.
    if (insertError && insertError.code !== UNIQUE_VIOLATION) {
      throw new Error(`Enregistrement du tirage impossible : ${insertError.message}`);
    }
    picks = (await readPicks(user, today)).filter((pick) => knownById.has(pick.song_id));
  }

  const { data: played, error: playedError } = await supabase
    .from("practice_log")
    .select("song_id")
    .eq("played_on", today);
  if (playedError) throw new Error(`Lecture de l'historique impossible : ${playedError.message}`);
  const playedIds = new Set(played.map((row) => row.song_id));

  return picks.flatMap((pick) => {
    const song = knownById.get(pick.song_id);
    return song ? [{ ...song, playedToday: playedIds.has(song.id) }] : [];
  });
}
