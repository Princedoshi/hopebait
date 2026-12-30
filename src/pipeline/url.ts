import { createHash } from "node:crypto";

const TRACKING_PARAM_PREFIXES = ["utm_", "mc_", "ga_", "pk_"];
const TRACKING_PARAM_EXACT = new Set([
  "fbclid",
  "gclid",
  "dclid",
  "msclkid",
  "ref",
  "ref_src",
  "igshid",
  "feature",
  "s",
  "taid",
  "ocid",
  "ncid",
]);

/**
 * Normalizes a URL for deduplication: enforces http(s), strips tracking params,
 * removes fragments, lowercases host, and trims trailing slash.
 */
export function canonicalizeUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Unsupported URL protocol: ${parsed.protocol}`);
  }

  parsed.hash = "";
  parsed.hostname = parsed.hostname.toLowerCase();

  for (const key of Array.from(parsed.searchParams.keys())) {
    const lower = key.toLowerCase();
    if (
      TRACKING_PARAM_EXACT.has(lower) ||
      TRACKING_PARAM_PREFIXES.some((prefix) => lower.startsWith(prefix))
    ) {
      parsed.searchParams.delete(key);
    }
  }

  // Sort remaining params for deterministic canonical form
  parsed.searchParams.sort();

  if (parsed.pathname.length > 1 && parsed.pathname.endsWith("/")) {
    parsed.pathname = parsed.pathname.slice(0, -1);
  }

  return parsed.toString();
}

export function hashCanonicalUrl(canonicalUrl: string): string {
  return createHash("sha256").update(canonicalUrl).digest("hex");
}

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
  "how", "in", "is", "it", "its", "of", "on", "or", "that", "the", "this", "to",
  "was", "were", "what", "when", "why", "will", "with", "after", "over", "into",
]);

/** Lightweight cluster key for spotting duplicate events across multiple outlets. */
export function buildTitleClusterKey(title: string): string {
  const tokens = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));

  const uniqueTop = Array.from(new Set(tokens)).sort().slice(0, 8);
  return uniqueTop.join("-");
}

export function slugifyHeadline(headline: string): string {
  const base = headline
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72)
    .replace(/-$/, "");

  return base || "story";
}

/** Basic SSRF guard for fetching external/user-supplied URLs. */
export function assertSafeExternalUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http:// and https:// URLs are allowed.");
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    throw new Error("Refusing to fetch private or local network address.");
  }

  return parsed;
}
