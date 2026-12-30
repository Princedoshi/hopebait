"use client";

import { useEffect, useRef, useState } from "react";
import { Flame, Sparkles, X } from "lucide-react";
import { useHopeStore } from "@/hooks/useHopeStore";

export function HopeDoseMeter() {
  const { hydrated, totalRead, todayCount, streak, levelInfo } = useHopeStore();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const pct = hydrated ? Math.round(levelInfo.progress * 100) : 0;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open Hope Dose progress"
        className="flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] sm:px-3"
      >
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <span className="tabular-nums whitespace-nowrap">
          Lv {hydrated ? levelInfo.level : 1}
        </span>
        <span
          className="hidden h-1.5 w-12 overflow-hidden rounded-full bg-[var(--surface-subtle)] sm:inline-block"
          aria-hidden="true"
        >
          <span
            className="block h-full rounded-full bg-[var(--accent)] transition-[width] duration-500 ease-out"
            style={{ width: `${Math.max(hydrated && totalRead > 0 ? 8 : 0, pct)}%` }}
          />
        </span>
        {hydrated && streak > 0 && (
          <span className="hidden items-center gap-0.5 text-[var(--ink-muted)] tabular-nums sm:inline-flex">
            <Flame className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
            {streak}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Hope Dose summary"
          className="popover-surface animate-card-rise fixed left-4 right-4 top-16 z-40 rounded-2xl p-4 sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-72"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                Hope Dose
              </p>
              <h3 className="mt-0.5 font-serif text-xl font-medium text-[var(--ink)]">
                Lv {levelInfo.level} · {levelInfo.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Hope Dose summary"
              className="rounded-full p-1 text-[var(--ink-soft)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="tabular-nums">
                {totalRead} / {levelInfo.nextTarget} stories read
              </span>
              <span className="tabular-nums">{pct}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-500 ease-out"
                style={{ width: `${Math.max(totalRead > 0 ? 6 : 0, pct)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[var(--ink-soft)]">
              {levelInfo.storiesToNext === 1
                ? "1 more story to level up."
                : `${levelInfo.storiesToNext} more stories to level up.`}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--border)] pt-3.5">
            <div className="rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5">
              <p className="text-[11px] text-[var(--ink-soft)]">Today&apos;s dose</p>
              <p className="mt-0.5 text-lg font-semibold text-[var(--ink)] tabular-nums">
                {todayCount}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5">
              <p className="text-[11px] text-[var(--ink-soft)]">Streak</p>
              <p className="mt-0.5 flex items-center gap-1 text-lg font-semibold text-[var(--ink)] tabular-nums">
                <Flame className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                {streak} {streak === 1 ? "day" : "days"}
              </p>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[var(--ink-soft)]">
            Stories count after 2 seconds on screen. Saved privately in this browser—no account needed.
          </p>
        </div>
      )}
    </div>
  );
}
