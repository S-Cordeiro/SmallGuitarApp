export const MAX_TAG_LENGTH = 40;
export const MAX_TAGS = 20;

/** Lowercases and trims a tag, collapsing inner spaces. Returns null if empty or too long. */
export function normalizeTag(input: string): string | null {
  const tag = input.trim().replace(/\s+/g, " ").toLowerCase();
  if (!tag || tag.length > MAX_TAG_LENGTH) return null;
  return tag;
}

/** Normalizes a list of tags and removes duplicates, keeping the first order. */
export function normalizeTags(inputs: string[]): string[] {
  const tags = inputs.map(normalizeTag).filter((tag): tag is string => tag !== null);
  return [...new Set(tags)];
}
