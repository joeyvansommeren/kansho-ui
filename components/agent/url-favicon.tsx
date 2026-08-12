import * as React from "react";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UrlFaviconProps {
  /**
   * Domain or source string. Its first character becomes the monogram; when
   * empty, a neutral globe is shown instead.
   */
  seed?: string;
  /** Tile shape — match the host component's geometry. */
  shape?: "sm" | "full";
  className?: string;
}

/**
 * A neutral, no-network favicon stand-in for a URL. Earlier revisions fetched
 * `google.com/s2/favicons` per URL, which leaked every browsed domain to a
 * third party (and cost a request each). This renders the hostname's first
 * letter — or a generic globe when there's nothing to key off — with no
 * network access at all. One shared tile, used by every URL surface.
 */
export function UrlFavicon({ seed, shape = "sm", className }: UrlFaviconProps) {
  const letter = seed?.trim().charAt(0).toUpperCase() ?? "";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-4 w-4 shrink-0 place-items-center overflow-hidden bg-surface-muted",
        shape === "full" ? "rounded-full" : "rounded-sm",
        className,
      )}
    >
      {letter ? (
        <span className="text-[9px] font-medium uppercase text-tertiary">
          {letter}
        </span>
      ) : (
        <Globe className="h-3 w-3 text-tertiary" strokeWidth={2} aria-hidden="true" />
      )}
    </span>
  );
}
