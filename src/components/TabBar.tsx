"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  {
    href: "/",
    label: "Accueil",
    icon: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  },
  {
    href: "/bibliotheque",
    label: "Bibliothèque",
    icon: "M4 4h4v16H4zM10 4h4v16h-4zM15.5 4.6l3.9-1 4 15.5-3.9 1z",
  },
];

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="safe-bottom fixed inset-x-0 bottom-0 border-t border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90"
    >
      <ul className="mx-auto flex max-w-2xl">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium"
              >
                <TabContent icon={tab.icon} label={tab.label} active={active} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Lights the tab up as soon as it is tapped, before the next page has loaded. */
function TabContent({ icon, label, active }: { icon: string; label: string; active: boolean }) {
  const { pending } = useLinkStatus();
  const highlighted = active || pending;
  return (
    <span
      className={`flex flex-col items-center gap-0.5 ${
        highlighted ? "text-amber-600 dark:text-amber-500" : "text-zinc-500 dark:text-zinc-400"
      }`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current">
        <path d={icon} />
      </svg>
      {label}
    </span>
  );
}
