// Skeleton grid shown while a fetch is in flight.
// Using the same grid layout as the real results keeps the page from
// "jumping" once real data replaces these placeholders.
export function LoadingGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="aspect-[2/3] animate-pulse rounded-xl bg-zinc-800"
        />
      ))}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-900/50 bg-red-950/20 px-6 py-16 text-center">
      <p className="text-sm text-red-300">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-lg bg-red-900/50 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-900/70"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 py-16 text-center">
      <p className="text-sm text-zinc-300">
        No results found for &ldquo;{query}&rdquo;
      </p>
      <p className="text-xs text-zinc-500">
        Try a different title or check your spelling.
      </p>
    </div>
  );
}
