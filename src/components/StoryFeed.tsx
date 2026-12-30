"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MOOD_VALUES,
  type FeedScope,
  type Story,
  type StoryMood,
} from "@/lib/schema";
import { filterStories, shuffleStories } from "@/lib/hope";
import { triggerNativeShare } from "@/lib/share";
import { useHopeStore } from "@/hooks/useHopeStore";
import { useKeyboardNav } from "@/hooks/useKeyboardNav";
import { FilterBar } from "./FilterBar";
import { StoryCard } from "./StoryCard";
import { StoryCardSkeleton } from "./StoryCardSkeleton";
import { RoundDivider } from "./RoundDivider";
import { EmptyState } from "./EmptyState";
import { Toast, type ToastMessage } from "./Toast";

const INITIAL_BATCH = 5;
const APPEND_BATCH = 4;

type FeedItem =
  | { kind: "story"; key: string; round: number; story: Story }
  | { kind: "divider"; key: string; round: number };

interface FeedExpansion {
  filterKey: string;
  items: FeedItem[];
  pendingQueue: Story[];
  nextRound: number;
  initializedRound1: boolean;
}

function parseScopeParam(raw: string | null): FeedScope {
  if (raw === "india" || raw === "world") return raw;
  return "all";
}

function parseMoodParam(raw: string | null): StoryMood | null {
  if (raw && (MOOD_VALUES as readonly string[]).includes(raw)) {
    return raw as StoryMood;
  }
  return null;
}

interface StoryFeedProps {
  stories: readonly Story[];
}

export function StoryFeed({ stories }: StoryFeedProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hydrated, isRead, isBookmarked, markStoryRead, toggleBookmark } =
    useHopeStore();

  const scope = parseScopeParam(searchParams.get("scope"));
  const mood = parseMoodParam(searchParams.get("mood"));
  const filterKey = `${scope}:${mood ?? "all"}`;

  const matchingStories = useMemo(
    () => filterStories(stories, scope, mood),
    [stories, scope, mood]
  );

  const [expansion, setExpansion] = useState<FeedExpansion>({
    filterKey,
    items: [],
    pendingQueue: [],
    nextRound: 2,
    initializedRound1: false,
  });

  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [openShareKey, setOpenShareKey] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastIdRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const cardListRef = useRef<HTMLDivElement | null>(null);
  const loadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string, tone: "default" | "accent" = "default") => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  // Derive visible feed items without setState-in-effect when filters change
  const visibleItems: FeedItem[] = useMemo(() => {
    if (matchingStories.length === 0) return [];
    const baseSlice = matchingStories.slice(0, INITIAL_BATCH).map((story) => ({
      kind: "story" as const,
      key: `1-${story.id}`,
      round: 1,
      story,
    }));

    if (expansion.filterKey !== filterKey) {
      return baseSlice;
    }
    return [...baseSlice, ...expansion.items];
  }, [matchingStories, expansion, filterKey]);

  const storyEntries = useMemo(
    () => visibleItems.filter((item): item is Extract<FeedItem, { kind: "story" }> => item.kind === "story"),
    [visibleItems]
  );

  const storyIndexByKey = useMemo(() => {
    const map = new Map<string, number>();
    storyEntries.forEach((entry, index) => {
      map.set(entry.key, index);
    });
    return map;
  }, [storyEntries]);

  const updateFilters = useCallback(
    (nextScope: FeedScope, nextMood: StoryMood | null) => {
      const params = new URLSearchParams();
      if (nextScope !== "all") params.set("scope", nextScope);
      if (nextMood) params.set("mood", nextMood);
      const query = params.toString();
      setFocusedIndex(-1);
      router.replace(query ? `/?${query}` : "/", { scroll: false });
    },
    [router]
  );

  const loadMore = useCallback(() => {
    if (matchingStories.length === 0) return;

    setIsLoadingMore(true);
    if (loadTimerRef.current) clearTimeout(loadTimerRef.current);

    loadTimerRef.current = setTimeout(() => {
      setExpansion((prev) => {
        const active: FeedExpansion =
          prev.filterKey === filterKey
            ? prev
            : {
                filterKey,
                items: [],
                pendingQueue: matchingStories.slice(INITIAL_BATCH),
                nextRound: 2,
                initializedRound1: true,
              };

        const queue = active.initializedRound1
          ? [...active.pendingQueue]
          : matchingStories.slice(INITIAL_BATCH);

        const nextItems = [...active.items];
        let round = active.nextRound;

        // If Round 1 has remaining unshown stories, append them first
        if (queue.length > 0) {
          const chunk = queue.splice(0, APPEND_BATCH);
          for (const story of chunk) {
            const targetRound = active.initializedRound1 ? round - 1 : 1;
            const entryRound =
              nextItems.some((item) => item.kind === "divider") ? targetRound : 1;
            nextItems.push({
              kind: "story",
              key: `${entryRound}-${story.id}`,
              round: entryRound,
              story,
            });
          }
          return {
            filterKey,
            items: nextItems,
            pendingQueue: queue,
            nextRound: round,
            initializedRound1: true,
          };
        }

        // Feed exhausted -> insert Round N divider and fresh shuffle!
        const lastStoryItem = [...nextItems]
          .reverse()
          .find((item) => item.kind === "story");
        const avoidId =
          lastStoryItem?.story.id ??
          matchingStories[Math.min(INITIAL_BATCH, matchingStories.length) - 1]?.id;

        const shuffled = shuffleStories(matchingStories, avoidId);
        const batch = shuffled.slice(0, APPEND_BATCH);
        const remainder = shuffled.slice(APPEND_BATCH);

        nextItems.push({
          kind: "divider",
          key: `divider-${round}`,
          round,
        });
        for (const story of batch) {
          nextItems.push({
            kind: "story",
            key: `${round}-${story.id}`,
            round,
            story,
          });
        }
        round += 1;

        return {
          filterKey,
          items: nextItems,
          pendingQueue: remainder,
          nextRound: round,
          initializedRound1: true,
        };
      });
      setIsLoadingMore(false);
    }, 180);
  }, [matchingStories, filterKey]);

  useEffect(() => {
    return () => {
      if (loadTimerRef.current) clearTimeout(loadTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || matchingStories.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingMore) {
          loadMore();
        }
      },
      { rootMargin: "260px 0px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, isLoadingMore, matchingStories.length]);

  const handleMarkRead = useCallback(
    (storyId: string) => {
      const result = markStoryRead(storyId);
      if (result.leveledUp) {
        showToast(
          `Level ${result.newLevel} · ${result.newTitle}`,
          "accent"
        );
      }
    },
    [markStoryRead, showToast]
  );

  const handleToggleBookmark = useCallback(
    (story: Story) => {
      const saved = toggleBookmark(story.id);
      showToast(saved ? "Saved for later." : "Removed from saved.");
    },
    [toggleBookmark, showToast]
  );

  const focusCardByIndex = useCallback((index: number) => {
    setFocusedIndex(index);
    const list = cardListRef.current;
    if (!list) return;
    const cards = list.querySelectorAll<HTMLElement>('[data-story-card="true"]');
    const target = cards[index];
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  useKeyboardNav({
    itemCount: storyEntries.length,
    focusedIndex,
    onFocusIndex: focusCardByIndex,
    onOpen: (index) => {
      const entry = storyEntries[index];
      if (entry) router.push(`/stories/${entry.story.slug}`);
    },
    onBookmark: (index) => {
      const entry = storyEntries[index];
      if (entry) handleToggleBookmark(entry.story);
    },
    onShare: (index) => {
      const entry = storyEntries[index];
      if (!entry) return;
      void triggerNativeShare(entry.story).then((result) => {
        if (result === "shared") {
          showToast("Story shared.");
        } else if (result === "unavailable") {
          setOpenShareKey((prev) => (prev === entry.key ? null : entry.key));
        }
      });
    },
  });

  const sampleBannerVisible = matchingStories.some((s) => s.isSample);

  return (
    <>
      <FilterBar
        scope={scope}
        mood={mood}
        onScopeChange={(next) => updateFilters(next, mood)}
        onMoodChange={(next) => updateFilters(scope, next)}
        onReset={() => updateFilters("all", null)}
        matchCount={matchingStories.length}
      />

      {sampleBannerVisible && (
        <p className="mb-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
          Showing <strong className="font-semibold text-[var(--ink)]">sample placeholder stories</strong> with{" "}
          <span className="font-medium">example.org</span> links so you can test the feed honestly before adding real reporting. See{" "}
          <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[11px] text-[var(--ink)]">
            CONTENT_GUIDE.md
          </code>
          .
        </p>
      )}

      {matchingStories.length === 0 ? (
        <EmptyState
          title="No stories match this filter yet"
          description="Try switching back to All or clearing the mood filter to keep scrolling verified good news."
          actionLabel="Reset filters"
          onAction={() => updateFilters("all", null)}
        />
      ) : (
        <>
          <div ref={cardListRef} className="space-y-5 sm:space-y-6">
            {visibleItems.map((item) => {
              if (item.kind === "divider") {
                return <RoundDivider key={item.key} round={item.round} />;
              }

              const currentIndex = storyIndexByKey.get(item.key) ?? -1;
              return (
                <Fragment key={item.key}>
                  <StoryCard
                    story={item.story}
                    isRead={hydrated && isRead(item.story.id)}
                    isBookmarked={hydrated && isBookmarked(item.story.id)}
                    isFocused={focusedIndex === currentIndex}
                    onFocus={() => setFocusedIndex(currentIndex)}
                    onMarkRead={handleMarkRead}
                    onToggleBookmark={handleToggleBookmark}
                    onNotify={(msg) => showToast(msg)}
                    shareMenuOpenOverride={openShareKey === item.key}
                    onShareMenuOpenChange={(open) =>
                      setOpenShareKey(open ? item.key : null)
                    }
                    disableReadTracking={!hydrated}
                  />
                </Fragment>
              );
            })}
          </div>

          <div ref={sentinelRef} className="mt-6 space-y-5" aria-live="polite">
            {isLoadingMore && <StoryCardSkeleton />}
            <div className="flex justify-center py-4">
              <button
                type="button"
                onClick={loadMore}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              >
                {isLoadingMore ? "Shuffling more hope…" : "Load more stories"}
              </button>
            </div>
          </div>

          <p className="mt-4 hidden text-center text-[11px] text-[var(--ink-soft)] sm:block">
            Keys: <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5">j</kbd>/
            <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5">k</kbd> move ·{" "}
            <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5">b</kbd> save ·{" "}
            <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5">s</kbd> share ·{" "}
            <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5">o</kbd> open
          </p>
        </>
      )}

      <Toast message={toast} onDismiss={dismissToast} />
    </>
  );
}
