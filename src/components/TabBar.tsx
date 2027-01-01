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
  {
    href: "/accordeur",
    label: "Accordeur",
    icon: "M8 2h2v8a2 2 0 0 0 4 0V2h2v8a4 4 0 0 1-3 3.87V22h-2v-8.13A4 4 0 0 1 8 10z",
  },
  {
    href: "/memo",
    label: "Mémo",
    icon: "M5 3h11l3 3v15H5zm3 5v2h8V8zm0 4v2h8v-2zm0 4v2h5v-2z",
  },
];

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="safe-bottom fixed inset-x-0 bottom-0 border-t border-fg/10 bg-surface/90 backdrop-blur"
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
        highlighted ? "font-bold text-maroon dark:text-sand" : "text-fg/60"
      }`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current">
        <path d={icon} fillRule="evenodd" />
      </svg>
      {label}
    </span>
  );
}
