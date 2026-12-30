"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { Story } from "@/lib/schema";
import { useHopeStore } from "@/hooks/useHopeStore";
import { useReadObserver } from "@/hooks/useReadObserver";
import { StoryActions } from "./StoryActions";
import { Toast, type ToastMessage } from "./Toast";

interface StoryDetailClientProps {
  story: Story;
}

export function StoryDetailClient({ story }: StoryDetailClientProps) {
  const { hydrated, isRead, isBookmarked, markStoryRead, toggleBookmark } =
    useHopeStore();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastIdRef = useRef(0);

  const showToast = useCallback((text: string, tone: "default" | "accent" = "default") => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text, tone });
  }, []);

  const handleMarkRead = useCallback(
    (storyId: string) => {
      const result = markStoryRead(storyId);
      if (result.leveledUp) {
        showToast(`Level ${result.newLevel} · ${result.newTitle}`, "accent");
      }
    },
    [markStoryRead, showToast]
  );

  const readRef = useReadObserver<HTMLDivElement>({
    storyId: story.id,
    onRead: handleMarkRead,
    disabled: !hydrated || isRead(story.id),
    threshold: 0.35,
  });

  const handleToggleBookmark = useCallback(() => {
    const saved = toggleBookmark(story.id);
    showToast(saved ? "Saved for later." : "Removed from saved.");
  }, [story.id, toggleBookmark, showToast]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "b") {
        event.preventDefault();
        handleToggleBookmark();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleToggleBookmark]);

  const read = hydrated && isRead(story.id);
  const bookmarked = hydrated && isBookmarked(story.id);

  return (
    <div ref={readRef} className="mt-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs text-[var(--ink-soft)]">
        {read ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Counted toward your Hope Dose
          </span>
        ) : (
          <span>Stays in your Hope Dose after 2 seconds</span>
        )}
      </div>

      <StoryActions
        story={story}
        bookmarked={bookmarked}
        onToggleBookmark={handleToggleBookmark}
        onNotify={(msg) => showToast(msg)}
        size="md"
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
