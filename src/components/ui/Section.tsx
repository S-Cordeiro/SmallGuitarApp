export function PageHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <header className="mb-6 flex items-end justify-between gap-4 pt-2">
      <h1 className="text-3xl font-bold">{title}</h1>
      {action}
    </header>
  );
}

export const ACCENT_CLASSES = {
  terracotta: "bg-terracotta text-maroon",
  turquoise: "bg-turquoise text-ink",
  sand: "bg-sand text-maroon",
};

export type Accent = keyof typeof ACCENT_CLASSES;

/** A box with a colored title bar, used to separate the sections of a page. */
export function Section({
  title,
  accent,
  action,
  children,
}: {
  title: string;
  accent: Accent;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6 overflow-hidden rounded-3xl bg-surface shadow-sm ring-1 ring-fg/10">
      <div
        className={`flex min-h-14 items-center justify-between gap-4 px-4 py-2 ${ACCENT_CLASSES[accent]}`}
      >
        <h2 className="text-xl font-bold">{title}</h2>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-fg/30 p-6 text-center text-fg/75">
      {children}
    </div>
  );
}
