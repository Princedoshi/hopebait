"use client";

import {
  MOOD_META,
  MOOD_VALUES,
  SCOPE_OPTIONS,
  type FeedScope,
  type StoryMood,
} from "@/lib/schema";

interface FilterBarProps {
  scope: FeedScope;
  mood: StoryMood | null;
  onScopeChange: (scope: FeedScope) => void;
  onMoodChange: (mood: StoryMood | null) => void;
  onReset: () => void;
  matchCount: number;
}

export function FilterBar({
  scope,
  mood,
  onScopeChange,
  onMoodChange,
  onReset,
  matchCount,
}: FilterBarProps) {
  const hasFilters = scope !== "all" || mood !== null;

  return (
    <section aria-label="Feed filters" className="mb-6 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Scope filter"
          className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
        >
          {SCOPE_OPTIONS.map((option) => {
            const active = scope === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onScopeChange(option.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--ink-soft)]">
          <span className="tabular-nums whitespace-nowrap">
            {matchCount} {matchCount === 1 ? "story" : "stories"}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label="Mood filters"
        className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {MOOD_VALUES.map((moodValue) => {
          const active = mood === moodValue;
          return (
            <button
              key={moodValue}
              type="button"
              aria-pressed={active}
              onClick={() => onMoodChange(active ? null : moodValue)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              }`}
            >
              {MOOD_META[moodValue].label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
