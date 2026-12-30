import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const storyCategoryEnum = pgEnum("story_category", [
  "india",
  "world",
  "science",
  "kindness",
  "comeback",
  "planet",
  "animals",
]);

export const rawItemStatusEnum = pgEnum("raw_item_status", [
  "fetched",
  "duplicate",
  "rule_dropped",
  "triaged_rejected",
  "triaged_pass",
  "drafted",
  "error",
]);

export const storyStatusEnum = pgEnum("story_status", [
  "needs_review",
  "flagged_review",
  "published",
  "rejected",
  "archived",
]);

export const aiStageEnum = pgEnum("ai_stage", [
  "gate1_triage",
  "gate2_writer",
  "gate3_critic",
]);

export const sources = pgTable(
  "sources",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    feedUrl: text("feed_url").notNull().unique(),
    siteUrl: text("site_url").notNull(),
    defaultRegion: text("default_region").notNull().default("world"), // 'india' | 'world'
    categoryHints: text("category_hints").array().notNull().default([]),
    trustTier: integer("trust_tier").notNull().default(2), // 1 (highest) - 3
    active: boolean("active").notNull().default(true),
    etag: text("etag"),
    lastModifiedHeader: text("last_modified_header"),
    lastFetchedAt: timestamp("last_fetched_at", { withTimezone: true }),
    lastError: text("last_error"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("sources_active_idx").on(table.active)]
);

export const ingestRuns = pgTable("ingest_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  trigger: text("trigger").notNull().default("cron"), // 'cron' | 'manual' | 'cli'
  startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  fetchedCount: integer("fetched_count").notNull().default(0),
  dedupedCount: integer("deduped_count").notNull().default(0),
  ruleDroppedCount: integer("rule_dropped_count").notNull().default(0),
  triagedPassCount: integer("triaged_pass_count").notNull().default(0),
  draftedCount: integer("drafted_count").notNull().default(0),
  errorCount: integer("error_count").notNull().default(0),
  estCostUsd: doublePrecision("est_cost_usd").notNull().default(0),
  summaryJson: jsonb("summary_json").$type<Record<string, unknown>>(),
});

export const rawItems = pgTable(
  "raw_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceId: uuid("source_id").references(() => sources.id, { onDelete: "set null" }),
    ingestRunId: uuid("ingest_run_id").references(() => ingestRuns.id, {
      onDelete: "set null",
    }),
    canonicalUrl: text("canonical_url").notNull().unique(),
    urlHash: text("url_hash").notNull().unique(),
    rawTitle: text("raw_title").notNull(),
    rawExcerpt: text("raw_excerpt").notNull().default(""),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    fetchedAt: timestamp("fetched_at", { withTimezone: true }).defaultNow().notNull(),
    status: rawItemStatusEnum("status").notNull().default("fetched"),
    clusterKey: text("cluster_key"),
    dropReason: text("drop_reason"),
  },
  (table) => [
    index("raw_items_status_idx").on(table.status),
    index("raw_items_cluster_idx").on(table.clusterKey),
    index("raw_items_source_idx").on(table.sourceId),
  ]
);

export const aiEvaluations = pgTable(
  "ai_evaluations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    rawItemId: uuid("raw_item_id")
      .notNull()
      .references(() => rawItems.id, { onDelete: "cascade" }),
    stage: aiStageEnum("stage").notNull(),
    modelName: text("model_name").notNull(),
    promptVersion: text("prompt_version").notNull().default("v1"),
    decision: text("decision").notNull(), // 'pass' | 'reject' | 'flag' | 'drafted'
    prRiskScore: integer("pr_risk_score"),
    evidenceScore: integer("evidence_score"),
    rejectionReason: text("rejection_reason"),
    outputJson: jsonb("output_json").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("ai_evals_raw_item_idx").on(table.rawItemId),
    index("ai_evals_stage_decision_idx").on(table.stage, table.decision),
  ]
);

export interface AdditionalSourceRef {
  name: string;
  url: string;
}

export interface StoryDraftSnapshot {
  headline: string;
  summary: string;
  whyItMatters: string;
  category: string;
  moods: string[];
  location: string;
  hopeScore: number;
  extractedFacts: string[];
  criticFlags: string[];
  headlinePaysOff: boolean;
  hasProblemStruggleProgress: boolean;
  ungroundedClaims: string[];
}

export const stories = pgTable(
  "stories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    primaryRawItemId: uuid("primary_raw_item_id").references(() => rawItems.id, {
      onDelete: "set null",
    }),
    headline: text("headline").notNull(),
    summary: text("summary").notNull(),
    whyItMatters: text("why_it_matters").notNull(),
    category: storyCategoryEnum("category").notNull(),
    moods: text("moods").array().notNull().default([]),
    location: text("location").notNull(),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url").notNull(),
    additionalSources: jsonb("additional_sources")
      .$type<AdditionalSourceRef[]>()
      .notNull()
      .default([]),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    imageUrl: text("image_url"),
    imageCredit: text("image_credit"),
    imageLicense: text("image_license"),
    hopeScore: integer("hope_score").notNull().default(7),
    isSample: boolean("is_sample").notNull().default(false),
    status: storyStatusEnum("status").notNull().default("needs_review"),
    rejectionReason: text("rejection_reason"),
    aiDraftSnapshot: jsonb("ai_draft_snapshot").$type<StoryDraftSnapshot>(),
    reviewedBy: text("reviewed_by"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("stories_status_published_idx").on(table.status, table.publishedAt),
    index("stories_category_idx").on(table.category),
  ]
);

export const corrections = pgTable(
  "corrections",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    storyId: uuid("story_id")
      .notNull()
      .references(() => stories.id, { onDelete: "cascade" }),
    note: text("note").notNull(),
    correctionType: text("correction_type").notNull().default("clarification"), // 'clarification' | 'update' | 'retraction'
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("corrections_story_idx").on(table.storyId)]
);
