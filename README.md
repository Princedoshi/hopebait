# Hopebait

A non-commercial, editorial good-news web app built to flip doomscrolling mechanics for hope.

> **Core rule:** Bait the curiosity, never lie. Every headline must pay off. Every story shows its source and date and links to the original.

No ads, no accounts, no trackers, no backend. All stories live in `data/stories.json` (validated with Zod), and your reading dose, streak, bookmarks, and theme stay privately in your browser's `localStorage`.

> **Architecture:** see [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for end-to-end diagrams of the public app and the scaffolded Phase 2 ingestion pipeline (Postgres + RSS + AI drafting + admin review).

---

## Features (Phase 1)

- **Mobile-first endless scroll** (`IntersectionObserver`) with 20-second editorial cards: headline, 2–3 sentence summary (*problem → struggle → progress*), *Why it matters*, source, and date.
- **Never-finished reshuffle:** When you reach the end of matching stories, a **`Round 2 — fresh shuffle`** divider appears and deals a freshly shuffled round.
- **Filters:** Scope (`All` / `India` / `World`) and moods (`Need Hope`, `Proud Indian`, `Humans Being Kind`, `Science Wins`, `Comebacks`, `Planet`), synced with URL query parameters.
- **Hope Dose meter:** Stories count after staying mostly on screen (`>= 60%`) for 2 continuous seconds while the tab is visible. Levels up as you read, tracks your daily dose and streak, and persists in `localStorage`.
- **Share & Save:** Native Web Share API with WhatsApp and Copy Link fallbacks, plus bookmarks and a dedicated `/saved` view.
- **Story detail pages:** Statically generated `/stories/[slug]` routes with a prominent **"Read the original at \<source\>"** link.
- **Polish & Accessibility:** Warm light/dark mode (with pre-paint theme init), loading skeletons, empty states, keyboard navigation (`j`/`k` or arrows, `b` to save, `s` to share, `o`/`Enter` to open), `prefers-reduced-motion` support, and PWA installability (manifest + service worker + offline fallback).

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run validate:stories` | Validate `data/stories.json` with Zod |
| `npm run validate:sources` | Validate `data/sources.json` with Zod |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build locally |
| `npm run db:generate` | Generate SQL migrations from `src/db/schema.ts` into `drizzle/` |
| `npm run db:migrate` | Apply migrations from `drizzle/` to `DATABASE_URL` |
| `npm run db:push` | Push schema directly to the database (dev shortcut) |
| `npm run db:seed` | Upsert `data/sources.json` and `data/stories.json` into Postgres |

### Database setup (Phase 2, in progress)

The public app still reads `data/stories.json`. The Postgres schema, migrations, and
seed script are ready for the ingestion pipeline and admin review work.

1. Create a Postgres database (Supabase or Neon are both supported) and copy the
   connection string.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`.
   Scripts and `drizzle.config.ts` load `.env.local` first, then `.env`
   (via `scripts/load-env.ts`).
3. Apply the migrations and seed the sample data:

```bash
npm run db:migrate
npm run db:seed
```

---

## Adding Real Stories

The app ships with 12 clearly marked placeholder entries (`isSample: true`) pointing to `example.org`. Before going live, replace them with verified reporting.

1. Read [CONTENT_GUIDE.md](./CONTENT_GUIDE.md) for editorial rules and the verification checklist.
2. Add or update entries in `data/stories.json` following the Zod schema in `src/lib/schema.ts`:
   - `id`, `slug` (unique, kebab-case)
   - `headline`, `summary` (own words, 2–3 sentences), `whyItMatters`
   - `category`: `india | world | science | kindness | comeback | planet | animals`
   - `moods`: one or more of `need-hope | proud-indian | humans-being-kind | science-wins | comebacks | planet`
   - `location`, `sourceName`, `sourceUrl`, `publishedAt` (ISO date)
   - `imageUrl` (optional, free-to-use license only)
   - `hopeScore` (integer `1`–`10`)
   - `isSample` (`false` for real verified stories)
3. Validate and rebuild:

```bash
npm run validate:stories
npm run build
```

---

## Deploying to Vercel

Hopebait is zero-config ready for Vercel:

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [vercel.com/new](https://vercel.com/new).
3. Vercel automatically detects Next.js—keep the default build command (`npm run build`) and output settings.
4. Click **Deploy**.

Note: The service worker (`/sw.js`) only registers in production builds (`NODE_ENV === "production"`) so local development stays clean.

---

## Phase 1 Non-Goals

Intentionally excluded for later phases: backend API, database, authentication, admin CMS, RSS ingestion, AI classification, push notifications, comments, and analytics.
