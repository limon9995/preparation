// Restrained brand touch for empty lists (no subjects yet, no questions yet, etc.) —
// a small panda nod echoing the mobile app's mascot, without turning the admin panel
// into a cartoon. Used instead of a bare "No results" line.
export function PandaEmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface py-16 text-center">
      <span className="text-3xl" aria-hidden>
        🐼
      </span>
      <p className="mt-3 text-sm font-medium text-ink">{title}</p>
      {description && <p className="mt-1 text-sm text-ink-secondary">{description}</p>}
    </div>
  );
}
