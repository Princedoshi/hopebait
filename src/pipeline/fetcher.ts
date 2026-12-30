import Parser from "rss-parser";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import { assertSafeExternalUrl } from "./url";

const USER_AGENT =
  "HopebaitBot/0.1 (+https://hopebait.local; non-commercial editorial aggregator)";

const parser = new Parser({
  timeout: 12000,
  headers: {
    "User-Agent": USER_AGENT,
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
  },
});

export interface FetchedFeedItem {
  title: string;
  url: string;
  excerpt: string;
  publishedAt: Date | null;
}

export interface FeedFetchResult {
  notModified: boolean;
  items: FetchedFeedItem[];
  etag: string | null;
  lastModified: string | null;
}

function stripHtml(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchRssFeed(
  feedUrl: string,
  options?: { etag?: string | null; lastModified?: string | null }
): Promise<FeedFetchResult> {
  assertSafeExternalUrl(feedUrl);

  const headers: Record<string, string> = {
    "User-Agent": USER_AGENT,
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
  };
  if (options?.etag) headers["If-None-Match"] = options.etag;
  if (options?.lastModified) headers["If-Modified-Since"] = options.lastModified;

  const response = await fetch(feedUrl, {
    headers,
    signal: AbortSignal.timeout(12000),
    redirect: "follow",
  });

  if (response.status === 304) {
    return {
      notModified: true,
      items: [],
      etag: response.headers.get("etag") ?? options?.etag ?? null,
      lastModified: response.headers.get("last-modified") ?? options?.lastModified ?? null,
    };
  }

  if (!response.ok) {
    throw new Error(`Feed responded with HTTP ${response.status}`);
  }

  const xml = await response.text();
  const parsed = await parser.parseString(xml);

  const items: FetchedFeedItem[] = [];
  for (const entry of parsed.items ?? []) {
    const link = entry.link?.trim();
    const title = entry.title?.trim();
    if (!link || !title) continue;

    const rawSnippet =
      entry.contentSnippet ?? entry.summary ?? entry.content ?? "";
    const excerpt = stripHtml(String(rawSnippet)).slice(0, 600);
    const dateRaw = entry.isoDate ?? entry.pubDate;
    const parsedDate = dateRaw ? new Date(dateRaw) : null;
    const publishedAt =
      parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;

    items.push({ title, url: link, excerpt, publishedAt });
  }

  return {
    notModified: false,
    items,
    etag: response.headers.get("etag"),
    lastModified: response.headers.get("last-modified"),
  };
}

export interface ExtractedArticle {
  title: string;
  text: string;
  siteName: string | null;
  excerpt: string;
}

/**
 * Ephemerally fetches readable article text in memory for AI summarization.
 * Hopebait NEVER persists full article bodies in the database.
 */
export async function fetchReadableArticle(rawUrl: string): Promise<ExtractedArticle | null> {
  const safeUrl = assertSafeExternalUrl(rawUrl);

  const response = await fetch(safeUrl.toString(), {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(12000),
    redirect: "follow",
  });

  if (!response.ok) return null;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("html")) return null;

  const html = await response.text();
  const { document } = parseHTML(html);
  const reader = new Readability(document);
  const article = reader.parse();
  if (!article || !article.textContent) return null;

  const cleanedText = article.textContent.replace(/\s+/g, " ").trim().slice(0, 6000);
  if (cleanedText.length < 180) return null;

  return {
    title: article.title?.trim() ?? "",
    text: cleanedText,
    siteName: article.siteName?.trim() ?? null,
    excerpt: (article.excerpt ?? cleanedText).replace(/\s+/g, " ").trim().slice(0, 400),
  };
}
