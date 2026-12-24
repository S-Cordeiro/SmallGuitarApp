import { daysBetween } from "./dates";

const MAX_DAYS = 30;
const NEVER_PLAYED_WEIGHT = MAX_DAYS + 1;

/** Turns a string into a 32-bit unsigned integer (FNV-1a). */
function hashSeed(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Small deterministic pseudo-random generator returning numbers in [0, 1). */
function mulberry32(initial: number): () => number {
  let state = initial;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Weight of a song: more days since last played means more chances to be drawn. */
export function songWeight(lastPlayed: string | undefined, today: string): number {
  if (!lastPlayed) return NEVER_PLAYED_WEIGHT;
  const days = Math.max(0, daysBetween(lastPlayed, today));
  return Math.min(days, MAX_DAYS) + 1;
}

export function pickDailySongs(params: {
  songs: { id: string }[];
  lastPlayed: Record<string, string | undefined>;
  today: string;
  seed: string;
  count?: number;
}): string[] {
  const { songs, lastPlayed, today, seed, count = 2 } = params;
  const random = mulberry32(hashSeed(seed));

  // Sort by id so the result does not depend on the order of the input list.
  const pool = [...new Set(songs.map((song) => song.id))]
    .sort()
    .map((id) => ({ id, weight: songWeight(lastPlayed[id], today) }));

  const picked: string[] = [];
  while (picked.length < count && pool.length > 0) {
    const total = pool.reduce((sum, item) => sum + item.weight, 0);
    let target = random() * total;
    let index = pool.findIndex((item) => {
      target -= item.weight;
      return target < 0;
    });
    if (index === -1) index = pool.length - 1; // floating point safety
    const [chosen] = pool.splice(index, 1);
    if (chosen) picked.push(chosen.id);
  }
  return picked;
}
