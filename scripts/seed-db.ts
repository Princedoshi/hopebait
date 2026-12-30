import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { closeDb, getDb } from "../src/db";
import { sources, stories } from "../src/db/schema";
import { storiesSchema } from "../src/lib/schema";
import { sourcesListSchema } from "../src/pipeline/source-schema";

async function main() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL is not configured. Copy .env.example to .env.local and add your Postgres URL.");
    process.exit(1);
  }

  const rawSources = JSON.parse(readFileSync(resolve(process.cwd(), "data/sources.json"), "utf8"));
  const parsedSources = sourcesListSchema.parse(rawSources);

  for (const src of parsedSources) {
    await db
      .insert(sources)
      .values({
        slug: src.slug,
        name: src.name,
        feedUrl: src.feedUrl,
        siteUrl: src.siteUrl,
        defaultRegion: src.defaultRegion,
        categoryHints: src.categoryHints,
        trustTier: src.trustTier,
        active: src.active,
        notes: src.notes ?? null,
      })
      .onConflictDoUpdate({
        target: sources.slug,
        set: {
          name: src.name,
          feedUrl: src.feedUrl,
          siteUrl: src.siteUrl,
          defaultRegion: src.defaultRegion,
          categoryHints: src.categoryHints,
          trustTier: src.trustTier,
          notes: src.notes ?? null,
          updatedAt: new Date(),
        },
      });
  }

  console.log(`Seeded ${parsedSources.length} RSS/Atom sources.`);

  const rawStories = JSON.parse(readFileSync(resolve(process.cwd(), "data/stories.json"), "utf8"));
  const parsedStories = storiesSchema.parse(rawStories);

  for (const story of parsedStories) {
    await db
      .insert(stories)
      .values({
        slug: story.slug,
        headline: story.headline,
        summary: story.summary,
        whyItMatters: story.whyItMatters,
        category: story.category,
        moods: story.moods,
        location: story.location,
        sourceName: story.sourceName,
        sourceUrl: story.sourceUrl,
        publishedAt: new Date(story.publishedAt),
        imageUrl: story.imageUrl ?? null,
        hopeScore: story.hopeScore,
        isSample: story.isSample,
        status: "published",
      })
      .onConflictDoNothing({ target: stories.slug });
  }

  console.log(`Seeded up to ${parsedStories.length} stories (skipped existing slugs).`);
  await closeDb();
}

main().catch(async (error) => {
  console.error("Seed failed:", error);
  await closeDb();
  process.exit(1);
});
