"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  computeUpdatedStreak,
  getEffectiveStreak,
  getHopeLevelInfo,
  getLocalDateKey,
} from "@/lib/hope";

const STORAGE_KEY = "hopebait:state:v1";

export interface HopeState {
  readIds: string[];
  dailyCounts: Record<string, number>;
  streak: number;
  lastReadDate: string | null;
  bookmarks: string[];
}

export interface MarkReadResult {
  added: boolean;
  leveledUp: boolean;
  newLevel: number;
  newTitle: string;
}

const DEFAULT_STATE: HopeState = {
  readIds: [],
  dailyCounts: {},
  streak: 0,
  lastReadDate: null,
  bookmarks: [],
};

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSnapshot: HopeState = DEFAULT_STATE;

function parseState(raw: string | null): HopeState {
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<HopeState>;
    const readIds = Array.isArray(parsed.readIds)
      ? parsed.readIds.filter((id): id is string => typeof id === "string")
      : [];
    const bookmarks = Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks.filter((id): id is string => typeof id === "string")
      : [];
    const dailyCounts =
      parsed.dailyCounts && typeof parsed.dailyCounts === "object"
        ? Object.fromEntries(
            Object.entries(parsed.dailyCounts).filter(
              (entry): entry is [string, number] =>
                typeof entry[0] === "string" &&
                typeof entry[1] === "number" &&
                Number.isFinite(entry[1])
            )
          )
        : {};
    const streak =
      typeof parsed.streak === "number" && Number.isFinite(parsed.streak)
        ? Math.max(0, Math.floor(parsed.streak))
        : 0;
    const lastReadDate =
      typeof parsed.lastReadDate === "string" ? parsed.lastReadDate : null;

    return {
      readIds: Array.from(new Set(readIds)),
      dailyCounts,
      streak,
      lastReadDate,
      bookmarks: Array.from(new Set(bookmarks)),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getSnapshot(): HopeState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return DEFAULT_STATE;
  }

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSnapshot = parseState(raw);
  }
  return cachedSnapshot;
}

function getServerSnapshot(): HopeState {
  return DEFAULT_STATE;
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
      listener();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function writeState(next: HopeState) {
  cachedSnapshot = next;
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota or private-mode failures gracefully
  }
  emitChange();
}

export function useHopeStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const markStoryRead = useCallback((storyId: string): MarkReadResult => {
    const current = getSnapshot();
    const currentLevel = getHopeLevelInfo(current.readIds.length);

    if (current.readIds.includes(storyId)) {
      return {
        added: false,
        leveledUp: false,
        newLevel: currentLevel.level,
        newTitle: currentLevel.title,
      };
    }

    const todayKey = getLocalDateKey();
    const nextReadIds = [...current.readIds, storyId];
    const nextDailyCounts = {
      ...current.dailyCounts,
      [todayKey]: (current.dailyCounts[todayKey] ?? 0) + 1,
    };
    const nextStreak = computeUpdatedStreak(
      current.streak,
      current.lastReadDate,
      todayKey
    );

    writeState({
      ...current,
      readIds: nextReadIds,
      dailyCounts: nextDailyCounts,
      streak: nextStreak,
      lastReadDate: todayKey,
    });

    const nextLevel = getHopeLevelInfo(nextReadIds.length);
    return {
      added: true,
      leveledUp: nextLevel.level > currentLevel.level,
      newLevel: nextLevel.level,
      newTitle: nextLevel.title,
    };
  }, []);

  const toggleBookmark = useCallback((storyId: string): boolean => {
    const current = getSnapshot();
    const exists = current.bookmarks.includes(storyId);
    const nextBookmarks = exists
      ? current.bookmarks.filter((id) => id !== storyId)
      : [storyId, ...current.bookmarks];

    writeState({
      ...current,
      bookmarks: nextBookmarks,
    });
    return !exists;
  }, []);

  const todayKey = hydrated ? getLocalDateKey() : "";
  const totalRead = state.readIds.length;
  const todayCount = todayKey ? state.dailyCounts[todayKey] ?? 0 : 0;
  const activeStreak = hydrated
    ? getEffectiveStreak(state.streak, state.lastReadDate, todayKey)
    : 0;
  const levelInfo = getHopeLevelInfo(totalRead);

  return {
    hydrated,
    readIds: state.readIds,
    bookmarks: state.bookmarks,
    totalRead,
    todayCount,
    streak: activeStreak,
    levelInfo,
    markStoryRead,
    toggleBookmark,
    isBookmarked: (id: string) => state.bookmarks.includes(id),
    isRead: (id: string) => state.readIds.includes(id),
  };
}
