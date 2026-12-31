/** Shown instantly while a tab's data loads, so tapping a tab always responds at once. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Chargement…" className="animate-pulse pt-2">
      <div className="mb-6 space-y-2">
        <div className="h-4 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-8 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
    </div>
  );
}
