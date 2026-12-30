import type { FeedScope, Story, StoryMood } from "./schema";

export interface HopeLevelInfo {
  level: number;
  title: string;
  currentMin: number;
  nextTarget: number;
  progress: number; // 0..1
  storiesToNext: number;
}

const LEVEL_TITLES = [
  "First Spark",
  "Warming Up",
  "Steady Glow",
  "Clear Sky",
  "Bright Horizon",
  "Hope Keeper",
  "Quiet Lighthouse",
  "Dawn Builder",
];

/**
 * Progressive thresholds:
 * Lv 1 -> 2: 3 stories
 * Lv 2 -> 3: 7 stories (4 more)
 * Lv 3 -> 4: 12 stories (5 more)
 * Lv 4 -> 5: 18 stories (6 more)
 * ...scaling by +1 per level so progress feels rewarding early and stays meaningful.
 */
export function getHopeLevelInfo(totalRead: number): HopeLevelInfo {
  const safeCount = Math.max(0, Math.floor(totalRead));
  let level = 1;
  let currentMin = 0;
  let step = 3;

  while (safeCount >= currentMin + step) {
    currentMin += step;
    level += 1;
    step += 1;
  }

  const nextTarget = currentMin + step;
  const intoLevel = safeCount - currentMin;
  const progress = Math.min(1, Math.max(0, intoLevel / step));
  const titleIndex = Math.min(level - 1, LEVEL_TITLES.length - 1);

  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    currentMin,
    nextTarget,
    progress,
    storiesToNext: Math.max(0, nextTarget - safeCount),
  };
}

/** Local calendar day key in YYYY-MM-DD format. */
export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getYesterdayKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

/** Compute next streak when a new story read happens on `todayKey`. */
export function computeUpdatedStreak(
  currentStreak: number,
  lastReadDate: string | null,
  todayKey = getLocalDateKey()
): number {
  if (!lastReadDate) return 1;
  if (lastReadDate === todayKey) return Math.max(1, currentStreak);
  if (lastReadDate === getYesterdayKey()) return Math.max(1, currentStreak) + 1;
  return 1;
}

/** Check whether stored streak is still alive (read today or yesterday). */
export function getEffectiveStreak(
  storedStreak: number,
  lastReadDate: string | null,
  todayKey = getLocalDateKey()
): number {
  if (!lastReadDate || storedStreak <= 0) return 0;
  if (lastReadDate === todayKey || lastReadDate === getYesterdayKey()) {
    return storedStreak;
  }
  return 0;
}

/** Fisher-Yates shuffle that avoids repeating `avoidFirstId` when possible. */
export function shuffleStories<T extends { id: string }>(
  items: readonly T[],
  avoidFirstId?: string
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  if (copy.length > 1 && avoidFirstId && copy[0].id === avoidFirstId) {
    const swapIndex = 1 + Math.floor(Math.random() * (copy.length - 1));
    [copy[0], copy[swapIndex]] = [copy[swapIndex], copy[0]];
  }

  return copy;
}

export function filterStories(
  stories: readonly Story[],
  scope: FeedScope,
  mood: StoryMood | null
): Story[] {
  return stories.filter((story) => {
    if (scope === "india" && story.category !== "india") return false;
    if (scope === "world" && story.category === "india") return false;
    if (mood && !story.moods.includes(mood)) return false;
    return true;
  });
}

export function getEstimateLabel(summary: string): string {
  const words = summary.trim().split(/\s+/).length;
  const seconds = Math.max(15, Math.min(45, Math.round((words / 220) * 60 + 10)));
  return `${Math.round(seconds / 5) * 5}s read`;
}
