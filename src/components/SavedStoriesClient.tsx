"use client";

import { useCallback, useRef, useState } from "react";
import type { Story } from "@/lib/schema";
import { useHopeStore } from "@/hooks/useHopeStore";
import { StoryCard } from "./StoryCard";
import { StoryCardSkeleton } from "./StoryCardSkeleton";
import { EmptyState } from "./EmptyState";
import { Toast, type ToastMessage } from "./Toast";

interface SavedStoriesClientProps {
  stories: readonly Story[];
}

export function SavedStoriesClient({ stories }: SavedStoriesClientProps) {
  const { hydrated, bookmarks, isRead, isBookmarked, markStoryRead, toggleBookmark } =
    useHopeStore();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastIdRef = useRef(0);

  const showToast = useCallback((text: string, tone: "default" | "accent" = "default") => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text, tone });
  }, []);

  if (!hydrated) {
    return (
      <div className="space-y-5">
        <StoryCardSkeleton />
        <StoryCardSkeleton />
      </div>
    );
  }

  const byId = new Map(stories.map((story) => [story.id, story]));
  const savedStories = bookmarks
    .map((id) => byId.get(id))
    .filter((story): story is Story => Boolean(story));

  if (savedStories.length === 0) {
    return (
      <EmptyState
        icon="bookmark"
        title="Nothing saved yet"
        description="Tap the bookmark icon on any story worth revisiting. Everything stays right here in your browser—no account required."
        actionLabel="Explore the feed"
        actionHref="/"
      />
    );
  }

  return (
    <>
      <div className="space-y-5 sm:space-y-6">
        {savedStories.map((story) => (
          <StoryCard
            key={story.id}
            story={story}
            isRead={isRead(story.id)}
            isBookmarked={isBookmarked(story.id)}
            onMarkRead={(id) => {
              const result = markStoryRead(id);
              if (result.leveledUp) {
                showToast(`Level ${result.newLevel} · ${result.newTitle}`, "accent");
              }
            }}
            onToggleBookmark={(item) => {
              const saved = toggleBookmark(item.id);
              showToast(saved ? "Saved for later." : "Removed from saved.");
            }}
            onNotify={(msg) => showToast(msg)}
          />
        ))}
      </div>
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
