/** Shown instantly while a tab's data loads, so tapping a tab always responds at once. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Chargement…" className="animate-pulse pt-2">
      <div className="mb-6 h-8 w-48 rounded bg-fg/10" />
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-40 rounded-3xl bg-fg/10" />
        ))}
      </div>
    </div>
  );
}
