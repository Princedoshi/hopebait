import { z } from "zod";

export const CATEGORY_VALUES = [
  "india",
  "world",
  "science",
  "kindness",
  "comeback",
  "planet",
  "animals",
] as const;

export const MOOD_VALUES = [
  "need-hope",
  "proud-indian",
  "humans-being-kind",
  "science-wins",
  "comebacks",
  "planet",
] as const;

export type StoryCategory = (typeof CATEGORY_VALUES)[number];
export type StoryMood = (typeof MOOD_VALUES)[number];
export type FeedScope = "all" | "india" | "world";

export const CATEGORY_META: Record<
  StoryCategory,
  { label: string; shortLabel: string }
> = {
  india: { label: "India", shortLabel: "India" },
  world: { label: "World", shortLabel: "World" },
  science: { label: "Science", shortLabel: "Science" },
  kindness: { label: "Kindness", shortLabel: "Kindness" },
  comeback: { label: "Comeback", shortLabel: "Comeback" },
  planet: { label: "Planet", shortLabel: "Planet" },
  animals: { label: "Animals", shortLabel: "Animals" },
};

export const MOOD_META: Record<StoryMood, { label: string }> = {
  "need-hope": { label: "Need Hope" },
  "proud-indian": { label: "Proud Indian" },
  "humans-being-kind": { label: "Humans Being Kind" },
  "science-wins": { label: "Science Wins" },
  comebacks: { label: "Comebacks" },
  planet: { label: "Planet" },
};

export const SCOPE_OPTIONS: { value: FeedScope; label: string }[] = [
  { value: "all", label: "All" },
  { value: "india", label: "India" },
  { value: "world", label: "World" },
];

const isHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const isIsoDateString = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$/.test(value)) {
    return false;
  }
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
};

export const storySchema = z.object({
  id: z.string().trim().min(1, "id is required"),
  slug: z
    .string()
    .trim()
    .min(1, "slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be URL-safe kebab-case"),
  headline: z.string().trim().min(10, "headline should be at least 10 characters").max(160),
  summary: z
    .string()
    .trim()
    .min(60, "summary should be 2-3 clear sentences")
    .max(700),
  whyItMatters: z
    .string()
    .trim()
    .min(20, "whyItMatters should explain the concrete impact")
    .max(400),
  category: z.enum(CATEGORY_VALUES),
  moods: z.array(z.enum(MOOD_VALUES)).min(1, "at least one mood tag is required"),
  location: z.string().trim().min(2, "location is required").max(80),
  sourceName: z.string().trim().min(2, "sourceName is required").max(120),
  sourceUrl: z.string().trim().refine(isHttpUrl, "sourceUrl must be a valid http(s) URL"),
  publishedAt: z
    .string()
    .trim()
    .refine(isIsoDateString, "publishedAt must be a valid ISO date (YYYY-MM-DD or ISO-8601)"),
  imageUrl: z
    .string()
    .trim()
    .refine(isHttpUrl, "imageUrl must be a valid http(s) URL")
    .optional(),
  hopeScore: z.number().int().min(1).max(10),
  isSample: z.boolean(),
});

export const storiesSchema = z.array(storySchema).superRefine((items, ctx) => {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  items.forEach((item, index) => {
    if (seenIds.has(item.id)) {
      ctx.addIssue({
        code: "custom",
        path: [index, "id"],
        message: `Duplicate story id "${item.id}"`,
      });
    }
    seenIds.add(item.id);

    if (seenSlugs.has(item.slug)) {
      ctx.addIssue({
        code: "custom",
        path: [index, "slug"],
        message: `Duplicate story slug "${item.slug}"`,
      });
    }
    seenSlugs.add(item.slug);
  });
});

export type Story = z.infer<typeof storySchema>;

/** Deterministic UTC formatting so SSR and client output always match. */
export function formatPublishedDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
