CREATE TYPE "public"."ai_stage" AS ENUM('gate1_triage', 'gate2_writer', 'gate3_critic');--> statement-breakpoint
CREATE TYPE "public"."raw_item_status" AS ENUM('fetched', 'duplicate', 'rule_dropped', 'triaged_rejected', 'triaged_pass', 'drafted', 'error');--> statement-breakpoint
CREATE TYPE "public"."story_category" AS ENUM('india', 'world', 'science', 'kindness', 'comeback', 'planet', 'animals');--> statement-breakpoint
CREATE TYPE "public"."story_status" AS ENUM('needs_review', 'flagged_review', 'published', 'rejected', 'archived');--> statement-breakpoint
CREATE TABLE "ai_evaluations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"raw_item_id" uuid NOT NULL,
	"stage" "ai_stage" NOT NULL,
	"model_name" text NOT NULL,
	"prompt_version" text DEFAULT 'v1' NOT NULL,
	"decision" text NOT NULL,
	"pr_risk_score" integer,
	"evidence_score" integer,
	"rejection_reason" text,
	"output_json" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "corrections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"story_id" uuid NOT NULL,
	"note" text NOT NULL,
	"correction_type" text DEFAULT 'clarification' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ingest_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trigger" text DEFAULT 'cron' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"fetched_count" integer DEFAULT 0 NOT NULL,
	"deduped_count" integer DEFAULT 0 NOT NULL,
	"rule_dropped_count" integer DEFAULT 0 NOT NULL,
	"triaged_pass_count" integer DEFAULT 0 NOT NULL,
	"drafted_count" integer DEFAULT 0 NOT NULL,
	"error_count" integer DEFAULT 0 NOT NULL,
	"est_cost_usd" double precision DEFAULT 0 NOT NULL,
	"summary_json" jsonb
);
--> statement-breakpoint
CREATE TABLE "raw_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" uuid,
	"ingest_run_id" uuid,
	"canonical_url" text NOT NULL,
	"url_hash" text NOT NULL,
	"raw_title" text NOT NULL,
	"raw_excerpt" text DEFAULT '' NOT NULL,
	"published_at" timestamp with time zone,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" "raw_item_status" DEFAULT 'fetched' NOT NULL,
	"cluster_key" text,
	"drop_reason" text,
	CONSTRAINT "raw_items_canonical_url_unique" UNIQUE("canonical_url"),
	CONSTRAINT "raw_items_url_hash_unique" UNIQUE("url_hash")
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"feed_url" text NOT NULL,
	"site_url" text NOT NULL,
	"default_region" text DEFAULT 'world' NOT NULL,
	"category_hints" text[] DEFAULT '{}' NOT NULL,
	"trust_tier" integer DEFAULT 2 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"etag" text,
	"last_modified_header" text,
	"last_fetched_at" timestamp with time zone,
	"last_error" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sources_slug_unique" UNIQUE("slug"),
	CONSTRAINT "sources_feed_url_unique" UNIQUE("feed_url")
);
--> statement-breakpoint
CREATE TABLE "stories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"primary_raw_item_id" uuid,
	"headline" text NOT NULL,
	"summary" text NOT NULL,
	"why_it_matters" text NOT NULL,
	"category" "story_category" NOT NULL,
	"moods" text[] DEFAULT '{}' NOT NULL,
	"location" text NOT NULL,
	"source_name" text NOT NULL,
	"source_url" text NOT NULL,
	"additional_sources" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"published_at" timestamp with time zone NOT NULL,
	"image_url" text,
	"image_credit" text,
	"image_license" text,
	"hope_score" integer DEFAULT 7 NOT NULL,
	"is_sample" boolean DEFAULT false NOT NULL,
	"status" "story_status" DEFAULT 'needs_review' NOT NULL,
	"rejection_reason" text,
	"ai_draft_snapshot" jsonb,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "ai_evaluations" ADD CONSTRAINT "ai_evaluations_raw_item_id_raw_items_id_fk" FOREIGN KEY ("raw_item_id") REFERENCES "public"."raw_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corrections" ADD CONSTRAINT "corrections_story_id_stories_id_fk" FOREIGN KEY ("story_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raw_items" ADD CONSTRAINT "raw_items_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raw_items" ADD CONSTRAINT "raw_items_ingest_run_id_ingest_runs_id_fk" FOREIGN KEY ("ingest_run_id") REFERENCES "public"."ingest_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stories" ADD CONSTRAINT "stories_primary_raw_item_id_raw_items_id_fk" FOREIGN KEY ("primary_raw_item_id") REFERENCES "public"."raw_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_evals_raw_item_idx" ON "ai_evaluations" USING btree ("raw_item_id");--> statement-breakpoint
CREATE INDEX "ai_evals_stage_decision_idx" ON "ai_evaluations" USING btree ("stage","decision");--> statement-breakpoint
CREATE INDEX "corrections_story_idx" ON "corrections" USING btree ("story_id");--> statement-breakpoint
CREATE INDEX "raw_items_status_idx" ON "raw_items" USING btree ("status");--> statement-breakpoint
CREATE INDEX "raw_items_cluster_idx" ON "raw_items" USING btree ("cluster_key");--> statement-breakpoint
CREATE INDEX "raw_items_source_idx" ON "raw_items" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "sources_active_idx" ON "sources" USING btree ("active");--> statement-breakpoint
CREATE INDEX "stories_status_published_idx" ON "stories" USING btree ("status","published_at");--> statement-breakpoint
CREATE INDEX "stories_category_idx" ON "stories" USING btree ("category");