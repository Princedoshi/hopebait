"use client";

import Link from "next/link";
import { ArrowUpRight, CheckCircle2, MapPin } from "lucide-react";
import {
  CATEGORY_META,
  formatPublishedDate,
  type Story,
} from "@/lib/schema";
import { getEstimateLabel } from "@/lib/hope";
import { useReadObserver } from "@/hooks/useReadObserver";
import { StoryActions } from "./StoryActions";

interface StoryCardProps {
  story: Story;
  isRead: boolean;
  isBookmarked: boolean;
  isFocused?: boolean;
  onFocus?: () => void;
  onMarkRead: (storyId: string) => void;
  onToggleBookmark: (story: Story) => void;
  onNotify: (text: string) => void;
  shareMenuOpenOverride?: boolean;
  onShareMenuOpenChange?: (open: boolean) => void;
  disableReadTracking?: boolean;
}

export function StoryCard({
  story,
  isRead,
  isBookmarked,
  isFocused = false,
  onFocus,
  onMarkRead,
  onToggleBookmark,
  onNotify,
  shareMenuOpenOverride,
  onShareMenuOpenChange,
  disableReadTracking = false,
}: StoryCardProps) {
  const cardRef = useReadObserver<HTMLElement>({
    storyId: story.id,
    onRead: onMarkRead,
    disabled: disableReadTracking || isRead,
  });

  const formattedDate = formatPublishedDate(story.publishedAt);
  const categoryLabel = CATEGORY_META[story.category].label;
  const readTimeLabel = getEstimateLabel(story.summary);

  return (
    <article
      ref={cardRef}
      tabIndex={-1}
      data-story-card="true"
      data-focused={isFocused ? "true" : undefined}
      onMouseEnter={onFocus}
      className="card-surface animate-card-rise group rounded-3xl p-5 transition-[border-color,box-shadow] duration-200 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
            {categoryLabel}
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--ink-soft)]">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{story.location}</span>
          </span>
          {story.isSample && (
            <span className="rounded-full border border-[var(--border-strong)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-soft)]">
              Sample
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[var(--ink-soft)] tabular-nums">
          <span>{readTimeLabel}</span>
          {isRead && (
            <span
              className="inline-flex items-center gap-1 text-[var(--accent)]"
              title="Counted toward your Hope Dose"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Read</span>
            </span>
          )}
        </div>
      </div>

      <h2 className="mt-4 font-serif text-[1.45rem] font-medium leading-[1.22] tracking-[-0.012em] text-[var(--ink)] sm:text-[1.75rem]">
        <Link
          href={`/stories/${story.slug}`}
          className="transition-colors hover:text-[var(--accent)] focus-visible:rounded-md"
        >
          {story.headline}
        </Link>
      </h2>

      <p className="mt-3.5 text-[0.97rem] leading-[1.68] text-[var(--ink-muted)] sm:text-[1.01rem]">
        {story.summary}
      </p>

      <div className="mt-5 rounded-2xl border-l-2 border-[var(--accent)] bg-[var(--surface-subtle)] px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--accent)]">
          Why it matters
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--ink)]">
          {story.whyItMatters}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
        <div className="min-w-0">
          <a
            href={story.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full items-center gap-1 text-xs font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            <span className="truncate">{story.sourceName}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-soft)]" aria-hidden="true" />
          </a>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[var(--ink-soft)] tabular-nums">
            <time dateTime={story.publishedAt}>{formattedDate}</time>
            <span aria-hidden="true">·</span>
            <span>Hope {story.hopeScore}/10</span>
          </p>
        </div>

        <StoryActions
          story={story}
          bookmarked={isBookmarked}
          onToggleBookmark={() => onToggleBookmark(story)}
          onNotify={onNotify}
          shareMenuOpenOverride={shareMenuOpenOverride}
          onShareMenuOpenChange={onShareMenuOpenChange}
        />
      </div>
    </article>
  );
}
