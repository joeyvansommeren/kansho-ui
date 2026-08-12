"use client";

import { cn } from "@/lib/utils";
import { UrlFavicon } from "@/components/agent/url-favicon";

export interface InlineUrlPillProps {
  /** Full URL (or bare host) — parsed for the display text and favicon. */
  url: string;
  /** Overrides the computed display text. */
  label?: string;
  /** Truncate the display text to this many characters (default 32). */
  maxLength?: number;
  /** Optional click passthrough; the href still navigates. */
  onClick?: () => void;
  className?: string;
}

function parseUrl(url: string): { domain: string; display: string } {
  try {
    const u = new URL(url);
    // Only web URLs get a favicon + host/path treatment; anything else
    // (mailto:, ftp:, …) shows its raw text with the generic globe.
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return { domain: "", display: url };
    }
    const host = u.hostname.replace(/^www\./, "");
    const path = (u.pathname === "/" ? "" : u.pathname) + u.search + u.hash;
    return { domain: u.hostname, display: host + path };
  } catch {
    const bare = url.replace(/^https?:\/\//, "").replace(/^www\./, "");
    return { domain: bare.split("/")[0], display: bare };
  }
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, Math.max(0, maxLength - 1))}…`;
}

/**
 * Renders a URL shared in a chat message as a compact, clickable chip that sits
 * inline on the text baseline and wraps with the prose. A favicon marks the
 * service (generic globe on failure); the host + path is shown, truncated.
 */
export function InlineUrlPill({
  url,
  label,
  maxLength = 32,
  onClick,
  className,
}: InlineUrlPillProps) {
  const { domain, display } = parseUrl(url);
  const full = label ?? display;
  const text = label ?? truncate(display, maxLength);

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      onClick={onClick}
      aria-label={full}
      title={full}
      className={cn(
        // The chip stays an opaque `bg-surface` (a light chip in light mode, a
        // dark chip in dark mode) so it reads cleanly inside a coloured bubble.
        // Hover deepens border + text rather than swapping the background to a
        // translucent overlay (which went muddy against the bubble).
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-border-soft dark:border-border-default bg-surface px-1.5 py-0.5 align-middle text-[12px] text-secondary outline-none transition-colors hover:border-border-default hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50",
        className,
      )}
    >
      <UrlFavicon seed={domain} />
      <span>{text}</span>
    </a>
  );
}
