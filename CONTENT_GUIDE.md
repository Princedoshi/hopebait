# Hopebait Content Guide

Hopebait exists to flip the mechanics of doomscrolling toward real, earned hope. Every story must reward a reader's curiosity with honest reporting—never fluff, hype, or fabricated positivity.

## The Core Rule

> **Bait the curiosity, never lie.** Every headline must pay off in the very next paragraph.

If a headline promises a surprising shift, a comeback, or a breakthrough, the summary must immediately deliver the concrete fact behind it.

## The Required Story Arc

Every story should move through three beats in 2–3 tight sentences (written in your own words):

1. **Real problem** — What was genuinely broken, unfair, fragile, or stuck?
2. **Struggle** — Why wasn't it easy? Mention setbacks, failed attempts, time, or cost.
3. **Progress** — What measurably changed, and what is still true today?

Do not skip the struggle. Progress without friction reads like corporate PR.

## What Belongs on Hopebait

- Verified local, national, or global progress with measurable outcomes
- Community-built solutions that survived real obstacles
- Peer-reviewed or field-tested science and medical steps forward
- Honest comebacks (institutions, ecosystems, towns, workers)
- Specific human kindness backed by real reporting

## What Does NOT Belong (Reject Immediately)

- **Toxic positivity** — dismissing grief, crisis, or systemic failure with a silver lining
- **Company PR dressed as news** — press releases, product launches, "pledges", or funding rounds without real-world results
- **Invented or embellished facts** — never smooth over missing details or exaggerate numbers
- **Unverified viral posts** — screenshots, anonymous threads, or forwarded messages without primary reporting
- **Clickbait pivots** — sensational headlines whose actual outcome is tiny or speculative

## Checklist for Adding a Real Story

Before adding an entry to `data/stories.json`, verify every box:

- [ ] **Primary source verified:** Open the original article yourself. Record the exact outlet in `sourceName` and direct canonical URL in `sourceUrl` (never a redirect or social post).
- [ ] **Publication date verified:** Copy the original publication date into `publishedAt` (`YYYY-MM-DD` or full ISO-8601).
- [ ] **Own-words summary:** Write 2–3 clear sentences in your own voice covering *problem → struggle → progress*. Do not copy-paste headlines or lead paragraphs.
- [ ] **Concrete `whyItMatters`:** Explain in 1 sentence what this changes beyond the single event (no clichés like "restores faith in humanity").
- [ ] **Headline payoff check:** Re-read the headline alongside the summary. Does the story genuinely deliver what the headline teased?
- [ ] **Image license check (optional `imageUrl`):** Only attach images you have clear permission to use (e.g., CC0, Public Domain, Unsplash/Pexels free license, or Wikimedia Commons with compatible terms). Omit `imageUrl` when unsure—typographic cards are first-class in Hopebait.
- [ ] **Honest taxonomy:**
  - `category`: one of `india | world | science | kindness | comeback | planet | animals`
  - `moods`: one or more of `need-hope | proud-indian | humans-being-kind | science-wins | comebacks | planet`
  - `hopeScore` (1–10): rate realistically based on verified scale and durability—reserve 9–10 for proven, repeatable impact.
- [ ] **Sample flag cleared:** Set `"isSample": false` for verified real stories. Remove or replace `isSample: true` placeholder entries before public launch.
- [ ] **Unique ID & slug:** Use a unique `id` and URL-safe kebab-case `slug`.
- [ ] **Validate locally:** Run `npm run validate:stories` and confirm zero schema errors before committing.

## Replacing Seed Data

The initial `data/stories.json` ships with 12 clearly marked sample stories (`isSample: true`) pointing to `https://example.org/hopebait-sample/...`. Replace them one by one with verified real stories using the checklist above, then run:

```bash
npm run validate:stories
npm run build
```
