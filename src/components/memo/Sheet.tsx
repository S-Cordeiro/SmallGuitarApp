import { ACCENT_CLASSES, type Accent } from "../ui/Section";

/** A themed cheat-sheet window that opens and closes with a tap. */
export function Sheet({
  title,
  accent,
  children,
}: {
  title: string;
  accent: Accent;
  children: React.ReactNode;
}) {
  return (
    <details className="group mb-4 overflow-hidden rounded-3xl bg-surface shadow-sm ring-1 ring-fg/10">
      <summary
        className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-2 [&::-webkit-details-marker]:hidden ${ACCENT_CLASSES[accent]}`}
      >
        <h2 className="text-xl font-bold">{title}</h2>
        <span aria-hidden="true" className="text-xl transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="space-y-4 p-4">{children}</div>
    </details>
  );
}
