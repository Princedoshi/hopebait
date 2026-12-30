"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark } from "lucide-react";
import { useHopeStore } from "@/hooks/useHopeStore";
import { HopeDoseMeter } from "./HopeDoseMeter";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const pathname = usePathname();
  const { hydrated, bookmarks } = useHopeStore();
  const isSaved = pathname === "/saved";

  return (
    <header className="header-glass sticky top-0 z-30 border-b border-[var(--border)]">
      <div className="mx-auto flex h-14 max-w-[640px] items-center justify-between gap-2 px-4 sm:h-16 sm:px-5">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2 rounded-full py-1 pr-2 text-[var(--ink)]"
          aria-label="Hopebait home"
        >
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] transition-transform duration-200 group-hover:scale-105"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
              <path
                d="M6.5 14.5a5.5 5.5 0 0 1 11 0"
                fill="var(--accent)"
              />
              <path
                d="M4 15.5h16"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <path
                d="M7.5 19h9"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.55"
              />
            </svg>
          </span>
          <span className="truncate font-serif text-lg font-medium tracking-[-0.015em] sm:text-xl">
            Hopebait
          </span>
        </Link>

        <nav aria-label="Primary actions" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <HopeDoseMeter />

          <Link
            href="/saved"
            aria-label={
              hydrated && bookmarks.length > 0
                ? `Saved stories (${bookmarks.length})`
                : "Saved stories"
            }
            aria-current={isSaved ? "page" : undefined}
            className={`relative flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors sm:px-3 ${
              isSaved
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5 shrink-0"
              fill={isSaved ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Saved</span>
            {hydrated && bookmarks.length > 0 && (
              <span className="tabular-nums text-[11px] font-semibold text-[var(--accent)]">
                {bookmarks.length}
              </span>
            )}
          </Link>

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
