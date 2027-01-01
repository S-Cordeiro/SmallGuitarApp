import { detectLinkType, LINK_LABELS, shortenUrl } from "@/lib/links";
import type { Song } from "@/types/database";

const LINK_STYLES = {
  tab: "bg-turquoise/20 text-fg",
  video: "bg-terracotta/25 text-fg",
  other: "bg-fg/10 text-fg",
};

export function TagChip({ tag }: { tag: string }) {
  return (
    <span className="rounded-full bg-sand/50 px-2.5 py-0.5 text-xs font-medium text-maroon dark:bg-sand/15 dark:text-sand">
      {tag}
    </span>
  );
}

function SongLink({ url }: { url: string }) {
  const type = detectLinkType(url);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl px-3 text-sm ${LINK_STYLES[type]}`}
    >
      <span className="font-semibold">{LINK_LABELS[type]}</span>
      <span className="truncate opacity-75">{shortenUrl(url, 28)}</span>
    </a>
  );
}

/** Displays a song. Interactive parts (checkbox, buttons) are passed as children. */
export function SongCard({
  song,
  top,
  children,
}: {
  song: Song;
  top?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl bg-sunken p-4 ring-1 ring-fg/10">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold break-words">{song.title}</h3>
          {song.artist && <p className="text-fg/70">{song.artist}</p>}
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
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Liens">
          {song.links.map((url) => (
            <li key={url} className="max-w-full">
              <SongLink url={url} />
            </li>
          ))}
        </ul>
      )}
      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </article>
  );
}
