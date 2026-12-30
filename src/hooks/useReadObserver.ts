"use client";

import { useEffect, useRef } from "react";

interface UseReadObserverOptions {
  storyId: string;
  onRead: (storyId: string) => void;
  disabled?: boolean;
  dwellMs?: number;
  threshold?: number;
}

/**
 * Triggers `onRead(storyId)` once a story element stays mostly on screen
 * (`threshold`, default 0.6) for `dwellMs` (default 2000ms) while the tab is visible.
 */
export function useReadObserver<T extends HTMLElement>({
  storyId,
  onRead,
  disabled = false,
  dwellMs = 2000,
  threshold = 0.6,
}: UseReadObserverOptions) {
  const ref = useRef<T | null>(null);
  const onReadRef = useRef(onRead);

  useEffect(() => {
    onReadRef.current = onRead;
  }, [onRead]);

  useEffect(() => {
    const element = ref.current;
    if (!element || disabled) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let isIntersecting = false;
    let completed = false;

    const clearTimer = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    };

    const startTimerIfEligible = () => {
      if (completed || timer !== null) return;
      if (!isIntersecting) return;
      if (document.visibilityState !== "visible") return;

      timer = setTimeout(() => {
        timer = null;
        if (isIntersecting && document.visibilityState === "visible" && !completed) {
          completed = true;
          onReadRef.current(storyId);
        }
      }, dwellMs);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isIntersecting = entry.isIntersecting && entry.intersectionRatio >= threshold;
        if (isIntersecting) {
          startTimerIfEligible();
        } else {
          clearTimer();
        }
      },
      { threshold: [0, threshold, 0.9] }
    );

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        startTimerIfEligible();
      } else {
        clearTimer();
      }
    };

    observer.observe(element);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearTimer();
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [storyId, disabled, dwellMs, threshold]);

  return ref;
}
