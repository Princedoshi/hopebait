import Link from "next/link";
import { Bookmark, Compass } from "lucide-react";

interface EmptyStateProps {
  icon?: "bookmark" | "compass";
  title: string;
  description: string;
  actionLabel: string;
  onAction?: () => void;
  actionHref?: string;
}

export function EmptyState({
  icon = "compass",
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
}: EmptyStateProps) {
  const Icon = icon === "bookmark" ? Bookmark : Compass;

  return (
    <div className="card-surface animate-card-rise rounded-3xl px-6 py-12 text-center sm:px-10">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-serif text-2xl font-medium text-[var(--ink)]">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--ink-muted)]">
        {description}
      </p>
      <div className="mt-6">
        {actionHref ? (
          <Link
            href={actionHref}
            className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
          >
            {actionLabel}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
