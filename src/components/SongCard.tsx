import { detectLinkType, LINK_LABELS } from "@/lib/links";
import type { Song } from "@/types/database";
import { Icon } from "./ui/Icon";

export function TagChip({ tag }: { tag: string }) {
  return (
    <span className="rounded-full bg-sand/50 px-2.5 py-0.5 text-xs font-medium text-maroon dark:bg-sand/15 dark:text-sand">
      {tag}
    </span>
  );
}

/** A link shown as a small icon: note = tab, play button = video, chain = other. */
function SongLink({ url }: { url: string }) {
  const type = detectLinkType(url);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${LINK_LABELS[type]} : ${url}`}
      title={LINK_LABELS[type]}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-fg/10 text-fg hover:bg-fg/15"
    >
      <Icon name={type === "other" ? "link" : type} />
    </a>
  );
}

/** Displays a song. Interactive parts (checkbox, buttons) are passed as children. */
export function SongCard({
  song,
  top,
  compact = false,
  inlineLinks = false,
  children,
}: {
  song: Song;
  top?: React.ReactNode;
  /** Smaller tile, for two-column lists. */
  compact?: boolean;
  /** Links on the same bottom row as the buttons (links left, buttons right). */
  inlineLinks?: boolean;
  children?: React.ReactNode;
}) {
  const links = song.links.length > 0 && (
    <ul
      className={`flex flex-wrap gap-2 ${inlineLinks ? "" : compact ? "mt-2" : "mt-3"}`}
      aria-label="Liens"
    >
      {song.links.map((url) => (
        <li key={url}>
          <SongLink url={url} />
        </li>
      ))}
    </ul>
  );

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
      {inlineLinks ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {links}
          {children}
        </div>
      ) : (
        <>
          {links}
          {children && (
            <div className={`flex flex-wrap gap-2 ${compact ? "mt-1" : "mt-3"}`}>{children}</div>
          )}
        </>
      )}
    </article>
  );
}
