export type LinkType = "tab" | "video" | "other";

export const LINK_LABELS: Record<LinkType, string> = {
  tab: "Tab",
  video: "Vidéo",
  other: "Lien",
};

const TAB_HOSTS = ["songsterr.com", "ultimate-guitar.com"];
const VIDEO_HOSTS = ["youtube.com", "youtu.be", "vimeo.com"];

function matchesHost(hostname: string, hosts: string[]): boolean {
  return hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
}

/** Guesses the kind of link from its address. */
export function detectLinkType(url: string): LinkType {
  let hostname: string;
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return "other";
  }
  if (matchesHost(hostname, TAB_HOSTS)) return "tab";
  if (matchesHost(hostname, VIDEO_HOSTS)) return "video";
  return "other";
}

export const MAX_URL_LENGTH = 2048;

/**
 * Cleans a link typed by the user. Adds "https://" when the scheme is missing.
 * Returns null when it is not a valid http(s) address.
 */
export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Short readable form of an address, e.g. "songsterr.com/a/wsa/…". */
export function shortenUrl(url: string, maxLength = 40): string {
  const readable = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return readable.length > maxLength ? `${readable.slice(0, maxLength - 1)}…` : readable;
}
