import type { Story } from "./schema";

export function getStoryPath(slug: string): string {
  return `/stories/${slug}`;
}

export function getAbsoluteStoryUrl(slug: string): string {
  if (typeof window === "undefined") {
    return getStoryPath(slug);
  }
  return new URL(getStoryPath(slug), window.location.origin).toString();
}

export function buildShareText(story: Story, url: string): string {
  const sampleNote = story.isSample ? " [Sample story]" : "";
  return `${story.headline}${sampleNote}\n\n${story.whyItMatters}\n\nRead on Hopebait: ${url}`;
}

export function buildWhatsAppUrl(story: Story, url: string): string {
  const text = buildShareText(story, url);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function canUseNativeShare(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function"
  );
}

export async function triggerNativeShare(story: Story): Promise<"shared" | "cancelled" | "unavailable"> {
  if (!canUseNativeShare()) {
    return "unavailable";
  }

  const url = getAbsoluteStoryUrl(story.slug);
  try {
    await navigator.share({
      title: story.headline,
      text: story.whyItMatters,
      url,
    });
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "cancelled";
    }
    return "unavailable";
  }
}

export async function copyStoryLink(slug: string): Promise<boolean> {
  const url = getAbsoluteStoryUrl(slug);
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = url;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
