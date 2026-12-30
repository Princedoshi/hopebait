export function StoryCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="card-surface rounded-3xl p-5 sm:p-7"
    >
      <div className="flex items-center gap-2">
        <div className="skeleton-shimmer h-5 w-16 rounded-full" />
        <div className="skeleton-shimmer h-4 w-28 rounded-full" />
      </div>
      <div className="mt-4 space-y-2.5">
        <div className="skeleton-shimmer h-7 w-full rounded-lg" />
        <div className="skeleton-shimmer h-7 w-4/5 rounded-lg" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="skeleton-shimmer h-4 w-full rounded" />
        <div className="skeleton-shimmer h-4 w-full rounded" />
        <div className="skeleton-shimmer h-4 w-3/4 rounded" />
      </div>
      <div className="mt-5 rounded-2xl bg-[var(--surface-subtle)] p-3.5">
        <div className="skeleton-shimmer h-3 w-24 rounded" />
        <div className="skeleton-shimmer mt-2 h-4 w-11/12 rounded" />
      </div>
      <div className="mt-5 flex items-center justify-between pt-4 border-t border-[var(--border)]">
        <div className="skeleton-shimmer h-4 w-36 rounded" />
        <div className="flex gap-2">
          <div className="skeleton-shimmer h-8 w-8 rounded-full" />
          <div className="skeleton-shimmer h-8 w-8 rounded-full" />
        </div>
      </div>
    </div>
  );
}
