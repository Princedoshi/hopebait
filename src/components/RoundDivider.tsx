import { Shuffle } from "lucide-react";

interface RoundDividerProps {
  round: number;
}

export function RoundDivider({ round }: RoundDividerProps) {
  return (
    <div
      role="separator"
      aria-label={`Round ${round} — fresh shuffle`}
      className="animate-card-rise my-8 flex items-center gap-3"
    >
      <span className="h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
      <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-muted)]">
        <Shuffle className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        Round {round} — fresh shuffle
      </span>
      <span className="h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
    </div>
  );
}
