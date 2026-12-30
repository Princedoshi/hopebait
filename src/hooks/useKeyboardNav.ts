"use client";

import { useEffect } from "react";

interface UseKeyboardNavOptions {
  itemCount: number;
  focusedIndex: number;
  onFocusIndex: (index: number) => void;
  onOpen: (index: number) => void;
  onBookmark: (index: number) => void;
  onShare: (index: number) => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return false;
}

export function useKeyboardNav({
  itemCount,
  focusedIndex,
  onFocusIndex,
  onOpen,
  onBookmark,
  onShare,
}: UseKeyboardNavOptions) {
  useEffect(() => {
    if (itemCount === 0) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      const key = event.key;

      if (key === "j" || key === "ArrowDown") {
        event.preventDefault();
        const next = focusedIndex < 0 ? 0 : Math.min(itemCount - 1, focusedIndex + 1);
        onFocusIndex(next);
        return;
      }

      if (key === "k" || key === "ArrowUp") {
        event.preventDefault();
        const prev = focusedIndex <= 0 ? 0 : focusedIndex - 1;
        onFocusIndex(prev);
        return;
      }

      if (focusedIndex < 0 || focusedIndex >= itemCount) return;

      if (key === "b") {
        event.preventDefault();
        onBookmark(focusedIndex);
        return;
      }

      if (key === "s") {
        event.preventDefault();
        onShare(focusedIndex);
        return;
      }

      if (key === "o") {
        event.preventDefault();
        onOpen(focusedIndex);
      } else if (key === "Enter") {
        const active = document.activeElement;
        const insideInteractive =
          active instanceof HTMLElement &&
          (active.tagName === "A" || active.tagName === "BUTTON");
        if (!insideInteractive) {
          event.preventDefault();
          onOpen(focusedIndex);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [itemCount, focusedIndex, onFocusIndex, onOpen, onBookmark, onShare]);
}
