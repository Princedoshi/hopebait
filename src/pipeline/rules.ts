export interface RuleCheckInput {
  url: string;
  title: string;
  excerpt: string;
  publishedAt: Date | null;
  maxAgeDays?: number;
}

export interface RuleCheckResult {
  passed: boolean;
  reason?: string;
}

const EXCLUDED_URL_PATTERNS = [
  /\/opinion\//i,
  /\/editorial\//i,
  /\/commentisfree\//i,
  /\/podcasts?\//i,
  /\/video(s)?\//i,
  /\/live(-blog)?\//i,
  /\/crosswords?\//i,
  /\/sponsored\//i,
  /\/brand-?studio\//i,
  /\/partner-?content\//i,
  /\/prnewswire\./i,
  /\/businesswire\./i,
];

const EXCLUDED_TITLE_PATTERNS = [
  /^(sponsored|partner content|paid post|watch:|listen:|podcast:|live updates?:|quiz:)/i,
  /\b(horoscope|crossword|daily briefing|morning newsletter|coupon code|black friday|best deals)\b/i,
  /\b(press release|announces partnership|raises \$\d+|series [a-d] funding)\b/i,
];

/**
 * Gate 0: deterministic, zero-cost filter to drop stale, opinion, media-only,
 * and obvious PR items before spending any AI tokens.
 */
export function runGate0Rules(input: RuleCheckInput): RuleCheckResult {
  const maxAgeDays = input.maxAgeDays ?? Number(process.env.INGEST_MAX_AGE_DAYS || 7);

  if (!input.title || input.title.trim().length < 15) {
    return { passed: false, reason: "title_too_short" };
  }

  if (EXCLUDED_URL_PATTERNS.some((pattern) => pattern.test(input.url))) {
    return { passed: false, reason: "excluded_url_section" };
  }

  if (EXCLUDED_TITLE_PATTERNS.some((pattern) => pattern.test(input.title.trim()))) {
    return { passed: false, reason: "excluded_title_pattern" };
  }

  if (input.publishedAt) {
    const ageMs = Date.now() - input.publishedAt.getTime();
    const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;
    if (ageMs > maxAgeMs) {
      return { passed: false, reason: "stale_article" };
    }
    // Guard against wildly invalid future timestamps (>24h ahead)
    if (ageMs < -24 * 60 * 60 * 1000) {
      return { passed: false, reason: "invalid_future_date" };
    }
  }

  return { passed: true };
}
