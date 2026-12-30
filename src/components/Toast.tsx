"use client";

import { useEffect } from "react";
import { Sparkles, Check } from "lucide-react";

export interface ToastMessage {
  id: number;
  text: string;
  tone?: "default" | "accent";
}

interface ToastProps {
  message: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDismiss, 2800);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  const isAccent = message.tone === "accent";

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium shadow-lg"
      style={{
        backgroundColor: isAccent ? "var(--accent)" : "var(--surface)",
        color: isAccent ? "var(--accent-ink)" : "var(--ink)",
        borderColor: isAccent ? "var(--accent)" : "var(--border-strong)",
      }}
    >
      {isAccent ? (
        <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      )}
      <span className="truncate">{message.text}</span>
    </div>
  );
}
