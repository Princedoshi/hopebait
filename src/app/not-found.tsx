import { EmptyState } from "@/components/EmptyState";

export default function NotFound() {
  return (
    <div className="py-10">
      <EmptyState
        title="That story isn't here"
        description="It may have moved or been replaced. Head back to the feed for fresh good news."
        actionLabel="Back to feed"
        actionHref="/"
      />
    </div>
  );
}
