"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, Copy, MessageCircle, Share2 } from "lucide-react";
import type { Story } from "@/lib/schema";
import {
  buildWhatsAppUrl,
  copyStoryLink,
  getAbsoluteStoryUrl,
  triggerNativeShare,
} from "@/lib/share";

interface StoryActionsProps {
  story: Story;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onNotify: (text: string) => void;
  shareMenuOpenOverride?: boolean;
  onShareMenuOpenChange?: (open: boolean) => void;
  size?: "sm" | "md";
}

export function StoryActions({
  story,
  bookmarked,
  onToggleBookmark,
  onNotify,
  shareMenuOpenOverride,
  onShareMenuOpenChange,
  size = "sm",
}: StoryActionsProps) {
  const [internalMenuOpen, setInternalMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [popKey, setPopKey] = useState(0);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const menuOpen = shareMenuOpenOverride ?? internalMenuOpen;
  const setMenuOpen = (next: boolean) => {
    setInternalMenuOpen(next);
    onShareMenuOpenChange?.(next);
  };

  const handleShareClick = async () => {
    const result = await triggerNativeShare(story);
    if (result === "shared") {
      onNotify("Story shared.");
      setMenuOpen(false);
      return;
    }
    if (result === "cancelled") {
      return;
    }
    // Native share unavailable -> show WhatsApp + Copy link fallback popover
    setMenuOpen(!menuOpen);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  const handleCopy = async () => {
    const ok = await copyStoryLink(story.slug);
    if (ok) {
      setCopied(true);
      onNotify("Link copied to clipboard.");
      setTimeout(() => setCopied(false), 1600);
      setMenuOpen(false);
    } else {
      onNotify("Could not copy link in this browser.");
    }
  };

  const handleBookmark = () => {
    setPopKey((k) => k + 1);
    onToggleBookmark();
  };

  const btnClass =
    size === "md"
      ? "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors"
      : "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors";

  const whatsappHref = menuOpen
    ? buildWhatsAppUrl(story, getAbsoluteStoryUrl(story.slug))
    : "#";

  return (
    <div ref={menuRef} className="relative flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={handleShareClick}
        aria-label={`Share "${story.headline}"`}
        aria-expanded={menuOpen}
        className={`${btnClass} border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]`}
      >
        <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        {size === "md" && <span>Share</span>}
      </button>

      <button
        key={popKey}
        type="button"
        onClick={handleBookmark}
        aria-pressed={bookmarked}
        aria-label={
          bookmarked
            ? `Remove "${story.headline}" from saved`
            : `Save "${story.headline}"`
        }
        className={`${btnClass} ${popKey > 0 ? "animate-pop" : ""} ${
          bookmarked
            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
            : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
        }`}
      >
        <Bookmark
          className="h-4 w-4 shrink-0"
          fill={bookmarked ? "currentColor" : "none"}
          aria-hidden="true"
        />
        {size === "md" && <span>{bookmarked ? "Saved" : "Save"}</span>}
      </button>

      {menuOpen && (
        <div
          role="menu"
          aria-label="Share options"
          className="popover-surface animate-card-rise absolute bottom-11 right-0 z-30 w-48 overflow-hidden rounded-2xl p-1.5"
        >
          <a
            role="menuitem"
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            <MessageCircle className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            WhatsApp
          </a>
          <button
            type="button"
            role="menuitem"
            onClick={handleCopy}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}
