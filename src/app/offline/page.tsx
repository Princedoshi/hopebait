import { EmptyState } from "@/components/EmptyState";

export default function OfflinePage() {
  return (
    <div className="py-10">
      <EmptyState
        title="You're offline right now"
        description="Reconnect to load fresh stories and original sources. Previously opened pages may still be cached in your browser."
        actionLabel="Try home"
        actionHref="/"
      />
    </div>
  );
}
