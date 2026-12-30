import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAllStories } from "@/lib/stories";
import { SavedStoriesClient } from "@/components/SavedStoriesClient";

export const metadata: Metadata = {
  title: "Saved stories",
  description: "Stories you bookmarked privately in this browser.",
};

export default function SavedPage() {
  const stories = getAllStories();

  return (
    <div>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to feed
      </Link>

      <header className="mb-7 mt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          Bookmarks
        </p>
        <h1 className="mt-2 font-serif text-[2rem] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--ink)] sm:text-[2.25rem]">
          Saved for a rough night.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
          Stored privately on this device—no login, no syncing, no tracking.
        </p>
      </header>

      <SavedStoriesClient stories={stories} />
    </div>
  );
}
