import { z } from "zod";
import { CATEGORY_VALUES } from "@/lib/schema";

const isHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

export const sourceSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be kebab-case"),
  name: z.string().trim().min(2).max(120),
  feedUrl: z.string().trim().refine(isHttpUrl, "feedUrl must be http(s)"),
  siteUrl: z.string().trim().refine(isHttpUrl, "siteUrl must be http(s)"),
  defaultRegion: z.enum(["india", "world"]),
  categoryHints: z.array(z.enum(CATEGORY_VALUES)).min(1),
  trustTier: z.number().int().min(1).max(3),
  active: z.boolean().default(true),
  notes: z.string().optional(),
});

export const sourcesListSchema = z.array(sourceSchema).superRefine((items, ctx) => {
  const seenSlugs = new Set<string>();
  const seenUrls = new Set<string>();
  items.forEach((item, index) => {
    if (seenSlugs.has(item.slug)) {
      ctx.addIssue({
        code: "custom",
        path: [index, "slug"],
        message: `Duplicate source slug "${item.slug}"`,
      });
    }
    seenSlugs.add(item.slug);

    if (seenUrls.has(item.feedUrl)) {
      ctx.addIssue({
        code: "custom",
        path: [index, "feedUrl"],
        message: `Duplicate feedUrl "${item.feedUrl}"`,
      });
    }
    seenUrls.add(item.feedUrl);
  });
});

export type SourceConfig = z.infer<typeof sourceSchema>;
