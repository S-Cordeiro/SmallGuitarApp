import { detectLinkType, LINK_LABELS, shortenUrl } from "@/lib/links";
import type { Song } from "@/types/database";

const LINK_STYLES = {
  tab: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  video: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
  other: "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
};

export function TagChip({ tag }: { tag: string }) {
  return (
    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">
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
    <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold break-words">{song.title}</h3>
          {song.artist && <p className="text-zinc-600 dark:text-zinc-400">{song.artist}</p>}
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
