import { detectLinkType, LINK_LABELS, shortenUrl } from "@/lib/links";
import type { Song } from "@/types/database";

const LINK_STYLES = {
  tab: "bg-turquoise/20 text-fg",
  video: "bg-fg text-page",
  other: "bg-fg/10 text-fg",
};

export function TagChip({ tag }: { tag: string }) {
  return (
    <span className="rounded-full bg-sand/50 px-2.5 py-0.5 text-xs font-medium text-maroon dark:bg-sand/15 dark:text-sand">
      {tag}
    </span>
  );
}

function SongLink({ url, compact }: { url: string; compact: boolean }) {
  const type = detectLinkType(url);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl px-3 text-sm ${LINK_STYLES[type]}`}
      aria-label={compact ? `${LINK_LABELS[type]} : ${url}` : undefined}
    >
      <span className="font-semibold">{LINK_LABELS[type]}</span>
      {!compact && <span className="truncate opacity-75">{shortenUrl(url, 28)}</span>}
    </a>
  );
}

/** Displays a song. Interactive parts (checkbox, buttons) are passed as children. */
export function SongCard({
  song,
  top,
  compact = false,
  children,
}: {
  song: Song;
  top?: React.ReactNode;
  /** Smaller tile, for the two-column library. */
  compact?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <article className={`rounded-2xl bg-sunken ring-1 ring-fg/10 ${compact ? "p-3" : "p-4"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className={`font-semibold break-words ${compact ? "leading-snug" : "text-lg"}`}>
            {song.title}
          </h3>
          {song.artist && <p className={`text-fg/70 ${compact ? "text-sm" : ""}`}>{song.artist}</p>}
        </div>
        {top}
      </div>
      {song.tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
          {song.tags.map((tag) => (
            <li key={tag}>
              <TagChip tag={tag} />
            </li>
          ))}
        </ul>
      )}
      {song.links.length > 0 && (
        <ul className={`flex flex-wrap gap-2 ${compact ? "mt-2" : "mt-3"}`} aria-label="Liens">
          {song.links.map((url) => (
            <li key={url} className="max-w-full">
              <SongLink url={url} compact={compact} />
            </li>
          ))}
        </ul>
      )}
      {children && (
        <div className={`flex flex-wrap gap-2 ${compact ? "mt-1" : "mt-3"}`}>{children}</div>
      )}
    </article>
  );
}
