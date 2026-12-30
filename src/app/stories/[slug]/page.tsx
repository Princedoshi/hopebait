import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import {
  CATEGORY_META,
  MOOD_META,
  formatPublishedDate,
} from "@/lib/schema";
import { getEstimateLabel } from "@/lib/hope";
import {
  getAdjacentStories,
  getAllStories,
  getStoryBySlug,
} from "@/lib/stories";
import { StoryDetailClient } from "@/components/StoryDetailClient";

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllStories().map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({
  params,
}: StoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) {
    return { title: "Story not found" };
  }

  return {
    title: story.headline,
    description: story.whyItMatters,
    openGraph: {
      title: story.headline,
      description: story.whyItMatters,
      type: "article",
      publishedTime: story.publishedAt,
    },
  };
}

export default async function StoryDetailPage({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) notFound();

  const { previous, next } = getAdjacentStories(story.slug);
  const categoryLabel = CATEGORY_META[story.category].label;
  const formattedDate = formatPublishedDate(story.publishedAt);
  const readTimeLabel = getEstimateLabel(story.summary);

  return (
    <article className="animate-card-rise">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to feed
      </Link>

      <div className="card-surface mt-5 rounded-3xl p-6 sm:p-8">
        {story.isSample && (
          <div className="mb-5 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
            <strong className="font-semibold text-[var(--ink)]">Sample entry:</strong>{" "}
            This placeholder demonstrates the Hopebait format and points to{" "}
            <span className="font-medium">example.org</span>. Replace it with verified reporting before launch.
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
            {categoryLabel}
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--ink-soft)]">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            {story.location}
          </span>
          <span className="text-[var(--ink-soft)]" aria-hidden="true">·</span>
          <time dateTime={story.publishedAt} className="text-[var(--ink-soft)] tabular-nums">
            {formattedDate}
          </time>
          <span className="text-[var(--ink-soft)]" aria-hidden="true">·</span>
          <span className="text-[var(--ink-soft)] tabular-nums">{readTimeLabel}</span>
        </div>

        <h1 className="mt-4 font-serif text-[1.75rem] font-medium leading-[1.18] tracking-[-0.02em] text-[var(--ink)] sm:text-[2.2rem]">
          {story.headline}
        </h1>

        {story.imageUrl && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={story.imageUrl}
              alt={story.headline}
              className="h-auto w-full object-cover"
            />
          </div>
        )}

        <p className="mt-5 text-[1.03rem] leading-[1.75] text-[var(--ink-muted)] sm:text-[1.08rem]">
          {story.summary}
        </p>

        <div className="mt-6 rounded-2xl border-l-2 border-[var(--accent)] bg-[var(--surface-subtle)] px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            Why it matters
          </p>
          <p className="mt-1.5 text-[0.98rem] leading-relaxed text-[var(--ink)]">
            {story.whyItMatters}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {story.moods.map((moodValue) => (
            <Link
              key={moodValue}
              href={`/?mood=${moodValue}`}
              className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {MOOD_META[moodValue].label}
            </Link>
          ))}
          <span className="ml-auto text-xs font-medium text-[var(--ink-soft)] tabular-nums">
            Hope score {story.hopeScore}/10
          </span>
        </div>

        <div className="mt-7 border-t border-[var(--border)] pt-6">
          <a
            href={story.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 sm:w-auto"
          >
            Read the original at {story.sourceName}
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          <StoryDetailClient story={story} />
        </div>
      </div>

      {(previous || next) && (
        <nav
          aria-label="Adjacent stories"
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {previous ? (
            <Link
              href={`/stories/${previous.slug}`}
              className="card-surface group rounded-2xl p-4 transition-colors hover:border-[var(--border-strong)]"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-soft)]">
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                Newer story
              </span>
              <p className="mt-1.5 line-clamp-2 font-serif text-base leading-snug text-[var(--ink)] group-hover:text-[var(--accent)]">
                {previous.headline}
              </p>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {next && (
            <Link
              href={`/stories/${next.slug}`}
              className="card-surface group rounded-2xl p-4 text-left transition-colors hover:border-[var(--border-strong)] sm:text-right"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-soft)] sm:ml-auto">
                Older story
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
              <p className="mt-1.5 line-clamp-2 font-serif text-base leading-snug text-[var(--ink)] group-hover:text-[var(--accent)]">
                {next.headline}
              </p>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
