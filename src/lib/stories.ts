import rawStories from "../../data/stories.json";
import { storiesSchema, type Story } from "./schema";

let cachedStories: readonly Story[] | null = null;

/**
 * Loads and Zod-validates data/stories.json.
 * Throws loudly during build or SSR if any entry violates the schema.
 */
export function getAllStories(): readonly Story[] {
  if (cachedStories) return cachedStories;

  const parsed = storiesSchema.safeParse(rawStories);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - [${issue.path.join(".")}] ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid data/stories.json:\n${details}`);
  }

  cachedStories = [...parsed.data].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  return cachedStories;
}

export function getStoryBySlug(slug: string): Story | undefined {
  return getAllStories().find((story) => story.slug === slug);
}

export function getAdjacentStories(slug: string): {
  previous: Story | null;
  next: Story | null;
} {
  const stories = getAllStories();
  const index = stories.findIndex((s) => s.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? stories[index - 1] : null,
    next: index < stories.length - 1 ? stories[index + 1] : null,
  };
}
