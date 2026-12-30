# Hopebait — Architecture

This document describes how Hopebait works end to end: the public reading experience
that exists today (Phase 1) and the ingestion, AI drafting, and editorial review
pipeline that is scaffolded but not yet implemented (Phase 2).

Legend: `(planned)` marks behaviour that is specified by the schema, env template, and
package scripts but is **not** wired up in code yet.

---

## 1. System context

```mermaid
flowchart LR
    reader(["Reader<br/>phone browser / installed PWA"])
    editor(["Editor<br/>reviews & publishes drafts"])

    hopebait["Hopebait<br/><i>endless good-news feed</i>"]

    sources["News publishers<br/>RSS/Atom feeds + article pages"]
    ai["AI provider<br/>Gemini — triage · draft · critique"]
    db[("PostgreSQL<br/>Supabase / Neon")]

    reader -->|"reads feed · saves · shares"| hopebait
    editor -->|"reviews drafts (planned /admin)"| hopebait
    hopebait -->|"pulls fresh candidates (planned)"| sources
    hopebait -->|"scores & drafts with AI (planned)"| ai
    hopebait -->|"persists stories (planned)"| db
```

---

## 2. Containers — browser, Next.js, database, ingest worker

```mermaid
flowchart TB
    subgraph Client["Browser / PWA container"]
        UI["React 19 client UI<br/>StoryFeed · StoryCard · FilterBar<br/>SavedStoriesClient · HopeDoseMeter"]
        Store["useHopeStore()<br/>localStorage 'hopebait:state:v1'<br/>readIds · dailyCounts · streak · bookmarks"]
        SW["Service Worker public/sw.js<br/>network-first · offline fallback"]
        UI <--> Store
    end

    subgraph Next["Next.js 16 App Router (Vercel)"]
        Pages["Server Components<br/>/ · /saved · /stories/[slug] · /offline"]
        Lib["src/lib<br/>stories.ts · schema.ts (Zod) · hope.ts · share.ts"]
        Actions["Route Handlers (planned)<br/>/admin · /api/revalidate"]
        Pages --> Lib
        Actions -.-> Lib
    end

    JSON[("data/stories.json<br/>12 sample stories — current source")]
    Tables[("PostgreSQL tables<br/>sources · raw_items · ingest_runs<br/>ai_evaluations · stories · corrections")]

    subgraph Worker["Ingest worker — GitHub Actions cron (planned)"]
        Fetch["fetchRssFeed()<br/>rss-parser · ETag/304"]
        Filter["canonicalizeUrl() · urlHash · clusterKey<br/>runGate0Rules()"]
        Gates["Gate 1 triage → Gate 2 writer → Gate 3 critic<br/>AI_PROVIDER=gemini or mock"]
        Fetch --> Filter --> Gates
    end

    UI -.->|"SSR HTML + hydration"| Pages
    SW -.->|"navigate fetch"| Pages
    Pages --> JSON
    Lib -.->|"Phase 2: published stories"| Tables
    Actions --> Tables
    Worker --> Tables
    Worker -->|"POST REVALIDATE_URL"| Actions
    Worker -->|"fetch feeds"| Feeds["RSS feeds<br/>data/sources.json"]
    Gates -->|"ephemeral text · Readability, never stored"| Sites["Publisher articles"]
    Gates -->|"AI calls"| Gemini["Gemini API"]
```

---

## 3. Read path — what happens when a reader opens the app today

```mermaid
sequenceDiagram
    actor R as Reader
    participant B as Browser PWA
    participant SW as Service Worker
    participant N as Next.js Server
    participant D as data/stories.json
    participant L as localStorage

    R->>B: Open /
    B->>SW: navigate GET /
    SW->>N: network-first, cache response copy
    N->>D: getAllStories() → Zod validate → sort by publishedAt
    D-->>N: Story[]
    N-->>B: HTML + serialized stories prop
    B->>L: read 'hopebait:state:v1'
    Note over B: useSyncExternalStore → hydrated=true
    loop Endless scroll
        B->>B: IntersectionObserver sentinel → loadMore()
        B->>B: filterStories(scope, mood) → shuffleStories() round 2, 3…
    end
    R->>B: card ≥60% visible for 2s, tab active
    B->>B: useReadObserver → markStoryRead(id)
    B->>L: write readIds, dailyCounts[today], streak, lastReadDate
    B-->>R: HopeDoseMeter + level-up toast
    R->>B: share / bookmark
    B->>B: navigator.share → WhatsApp / copy-link fallback
```

---

## 4. Target ingest pipeline — Gate 0 → Gate 3 → human review

```mermaid
flowchart LR
    A["Cron trigger<br/>(GitHub Actions, planned)"] --> B["Load active sources<br/>sources table"]
    B --> C["fetchRssFeed()<br/>ETag + Last-Modified → skip on 304"]
    C --> D{"Dedupe<br/>canonicalUrl · urlHash · clusterKey"}
    D -->|"seen before"| X1["raw_item: duplicate"]
    D -->|"new"| E["Gate 0 — rules.ts (free)<br/>short title · opinion/PR/podcast URL<br/>title patterns · older than 7 days"]
    E -->|"drop"| X2["raw_item: rule_dropped"]
    E -->|"pass"| F["Gate 1 — AI triage<br/>real progress? hopeful? → pass / reject"]
    F -->|"reject"| X3["raw_item: triaged_rejected"]
    F -->|"pass"| G["fetchReadableArticle()<br/>Readability in memory · 6000 chars · never stored"]
    G --> H["Gate 2 — AI writer<br/>headline · summary (problem→struggle→progress)<br/>whyItMatters · category · moods · hopeScore"]
    H --> I["Gate 3 — AI critic<br/>grounding · headline pays off · PR risk"]
    I --> J{"Critic verdict"}
    J -->|"flag"| K["story: flagged_review"]
    J -->|"ok"| L["story: needs_review"]
    K --> M["Admin inbox /admin<br/>ADMIN_SECRET protected (planned)"]
    L --> M
    M -->|"approve"| N["story: published"]
    M -->|"reject"| O["story: rejected + rejection_reason"]
    N --> P["POST /api/revalidate<br/>REVALIDATE_SECRET (planned)"]
    P --> Q["Public feed shows the story"]
```

Every AI call is logged in `ai_evaluations`; every run's counters go into `ingest_runs`
(`fetched_count`, `deduped_count`, `rule_dropped_count`, `triaged_pass_count`,
`drafted_count`, `est_cost_usd`).

---

## 5. Data model (from `src/db/schema.ts`)

```mermaid
erDiagram
    sources ||--o{ raw_items : "produces"
    ingest_runs ||--o{ raw_items : "collected in"
    raw_items ||--o{ ai_evaluations : "evaluated by"
    raw_items ||--o{ stories : "primary source of"
    stories ||--o{ corrections : "corrected by"

    sources {
        uuid id PK
        text slug UK
        text name
        text feed_url UK
        text site_url
        text default_region
        int trust_tier
        bool active
        text etag
        timestamp last_modified_header
        timestamp last_fetched_at
        text last_error
    }
    ingest_runs {
        uuid id PK
        text trigger
        timestamp started_at
        timestamp finished_at
        int fetched_count
        int deduped_count
        int rule_dropped_count
        int triaged_pass_count
        int drafted_count
        int error_count
        float est_cost_usd
        jsonb summary_json
    }
    raw_items {
        uuid id PK
        uuid source_id FK
        uuid ingest_run_id FK
        text canonical_url UK
        text url_hash UK
        text raw_title
        timestamp published_at
        text status
        text cluster_key
        text drop_reason
    }
    ai_evaluations {
        uuid id PK
        uuid raw_item_id FK
        enum stage
        text model_name
        text prompt_version
        text decision
        int pr_risk_score
        int evidence_score
        text rejection_reason
        jsonb output_json
    }
    stories {
        uuid id PK
        text slug UK
        uuid primary_raw_item_id FK
        text headline
        text summary
        text why_it_matters
        enum category
        text_list moods
        text source_name
        text source_url
        timestamp published_at
        int hope_score
        bool is_sample
        enum status
        text rejection_reason
        jsonb ai_draft_snapshot
        text reviewed_by
        timestamp reviewed_at
    }
    corrections {
        uuid id PK
        uuid story_id FK
        text note
        text correction_type
        timestamp created_at
    }
```

---

## 6. State ownership

The app deliberately separates server-owned content from device-owned reading state.

| Data | Owner | Persistence |
| --- | --- | --- |
| Stories, sources, drafts, reviews | Server | `data/stories.json` now → Postgres (planned) |
| Read history, daily counts, streak, bookmarks, theme | Device only | `localStorage` (`hopebait:state:v1`, `hopebait:theme`) — no accounts, no sync, no tracking |
| Feed filters (`scope`, `mood`) | URL | `/?scope=india&mood=...` |
| Offline shell + cached pages | Service Worker | `hopebait-v1` cache (`/`, `/saved`, `/offline`) |

---

## 7. Current status — exists vs. scaffolded vs. missing

| Layer | Files | Status |
| --- | --- | --- |
| Public app (feed, filters, hope meter, share, saved, detail pages, PWA, offline) | `src/app/**`, `src/components/**`, `src/hooks/**`, `src/lib/**`, `public/sw.js` | Built — reads JSON only |
| DB schema + connection + config | `src/db/schema.ts`, `src/db/index.ts`, `drizzle.config.ts` | Defined — nothing in `src/app` imports it; SQL migration generated in `drizzle/0000_tired_vapor.sql` |
| Migrations + env loading | `scripts/migrate-db.ts`, `scripts/load-env.ts` (`npm run db:migrate`) | Built — not yet applied to a live database |
| Source config + seed | `data/sources.json`, `scripts/seed-db.ts`, `scripts/validate-*.ts` | Works (needs a real `DATABASE_URL`) |
| Fetcher / Gate 0 / URL safety | `src/pipeline/fetcher.ts`, `rules.ts`, `url.ts`, `source-schema.ts` | Built, not called by anything |
| Ingest runner | `scripts/run-ingest.ts` | Missing (not yet in `package.json`) |
| AI Gates 1–3 (Gemini/mock provider) | `.env.example` expects them | Missing |
| Admin review inbox `/admin` | `ADMIN_SECRET` in `.env.example` | Missing |
| Cache revalidation | `REVALIDATE_URL`, `REVALIDATE_SECRET` | Missing (`/api/revalidate`) |
| GitHub Actions cron workflow | — | Missing |
| DB-backed public reads | `src/lib/stories.ts` reads JSON, no `getDb()` usage | Missing (Phase 2 cutover) |

Known drifts to fix before building Phase 2:

- `README.md` still describes Phase 1 only ("no backend / no DB / no AI").
- `npm run ingest` and `npm run test:pipeline` were removed from `package.json` until the ingest runner and pipeline tests exist.
