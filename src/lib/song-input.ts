import { normalizeUrl, shortenUrl } from "./links";
import { MAX_TAGS, normalizeTags } from "./tags";

export const MAX_TITLE_LENGTH = 200;
export const MAX_ARTIST_LENGTH = 200;
export const MAX_LINKS = 10;

export type SongInput = {
  title: string;
  artist: string | null;
  links: string[];
  tags: string[];
};

export type SongInputResult = { ok: true; value: SongInput } | { ok: false; error: string };

function readStrings(formData: FormData, name: string): string[] {
  return formData.getAll(name).filter((value): value is string => typeof value === "string");
}

/** Validates the song form fields ("title", "artist", repeated "link" and "tag"). */
export function parseSongInput(formData: FormData): SongInputResult {
  const rawTitle = formData.get("title");
  const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
  if (!title) return { ok: false, error: "Le titre est obligatoire." };
  if (title.length > MAX_TITLE_LENGTH) {
    return { ok: false, error: `Le titre doit faire au plus ${MAX_TITLE_LENGTH} caractères.` };
  }

  const rawArtist = formData.get("artist");
  const artist = typeof rawArtist === "string" ? rawArtist.trim() : "";
  if (artist.length > MAX_ARTIST_LENGTH) {
    return { ok: false, error: `L'artiste doit faire au plus ${MAX_ARTIST_LENGTH} caractères.` };
  }

  const links: string[] = [];
  for (const rawLink of readStrings(formData, "link")) {
    if (!rawLink.trim()) continue;
    const url = normalizeUrl(rawLink);
    if (!url) return { ok: false, error: `Lien invalide : ${shortenUrl(rawLink.trim())}` };
    if (!links.includes(url)) links.push(url);
  }
  if (links.length > MAX_LINKS) {
    return { ok: false, error: `Pas plus de ${MAX_LINKS} liens par morceau.` };
  }

  const tags = normalizeTags(readStrings(formData, "tag"));
  if (tags.length > MAX_TAGS) {
    return { ok: false, error: `Pas plus de ${MAX_TAGS} tags par morceau.` };
  }

  return { ok: true, value: { title, artist: artist || null, links, tags } };
}
