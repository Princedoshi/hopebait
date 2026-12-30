import { Suspense } from "react";
import { getAllStories } from "@/lib/stories";
import { StoryFeed } from "@/components/StoryFeed";
import { StoryCardSkeleton } from "@/components/StoryCardSkeleton";

export default function HomePage() {
  const stories = getAllStories();

  return (
    <div>
      <header className="mb-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          Good news only
        </p>
        <h1 className="mt-2 font-serif text-[2rem] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--ink)] sm:text-[2.4rem]">
          Scroll until you feel lighter.
        </h1>
        <p className="mt-2.5 max-w-[52ch] text-sm leading-relaxed text-[var(--ink-muted)] sm:text-[0.95rem]">
          Short, honest progress stories—real problem, struggle, then what moved forward. Every card links to its source.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="space-y-5">
            <StoryCardSkeleton />
            <StoryCardSkeleton />
          </div>
        }
      >
        <StoryFeed stories={stories} />
      </Suspense>
    </div>
  );
}
