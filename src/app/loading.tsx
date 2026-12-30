import { StoryCardSkeleton } from "@/components/StoryCardSkeleton";

export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading stories">
      <div className="space-y-3">
        <div className="skeleton-shimmer h-3 w-28 rounded" />
        <div className="skeleton-shimmer h-9 w-4/5 rounded-lg" />
        <div className="skeleton-shimmer h-4 w-full rounded" />
      </div>
      <StoryCardSkeleton />
      <StoryCardSkeleton />
    </div>
  );
}
