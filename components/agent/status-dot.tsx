import * as React from "react";
import { cn } from "@/lib/utils";
import type { StatusType } from "./status-types";
import { STATUS_DOT_CLASS } from "./status-meta";

// The dot-fill table now lives in status-meta.ts (the single source for every
// per-status presentation). Re-exported here so existing import sites keep
// working.
export { STATUS_DOT_CLASS };

export interface StatusDotProps {
  status: StatusType;
  /** Add a soft halo pulse — only meaningful while `running`. */
  pulse?: boolean;
  /** Override the dot dimensions. Accepts Tailwind h-/w- classes. Defaults to `"h-2 w-2"` (8 px). */
  size?: string;
  /** Accessible name. Omit when a visible text label sits beside the dot (decorative); supply it when the dot stands alone. */
  "aria-label"?: string;
  className?: string;
}

/**
 * A small status dot. Running dots get a soft halo and a gentle breathing
 * pulse (the kit's reasoning-pulse cadence) so a live monitoring grid reads
 * at a glance which agents are actually moving. Under reduced motion the
 * pulse stops but the halo stays, so "live" remains distinguishable.
 */
export function StatusDot({
  status,
  pulse = true,
  size = "h-2 w-2",
  "aria-label": ariaLabel,
  className,
}: StatusDotProps) {
  const isLive = status === "running" && pulse;
  return (
    <span
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      className={cn("relative inline-flex shrink-0", size, className)}
    >
      {isLive && (
        <span className="absolute -inset-1 rounded-full bg-accent-soft" />
      )}
      <span
        className={cn(
          "relative inline-block rounded-full transition-colors",
          size,
          STATUS_DOT_CLASS[status],
          isLive &&
            "motion-safe:animate-[reasoning-pulse_1.6s_ease-in-out_infinite]",
        )}
      />
    </span>
  );
}
