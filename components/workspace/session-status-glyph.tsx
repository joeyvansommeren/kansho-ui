import * as React from "react";
import { Pin } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusDot } from "@/components/agent/status-dot";
import type { StatusType } from "@/components/agent/status-types";
import type { SessionLifecycle } from "./workspace-types";

/**
 * Maps each session lifecycle onto the shared agent status tones so the
 * launcher speaks the same colour language as the rest of the kit. No new
 * colour table — `recent/running/failed/archived` reuse `StatusDot`.
 */
export const LIFECYCLE_TO_STATUS: Record<SessionLifecycle, StatusType> = {
  recent: "pending",
  running: "running",
  failed: "error",
  archived: "skipped",
};

export const SESSION_STATUS_LABEL: Record<SessionLifecycle, string> = {
  recent: "Recent",
  running: "Running",
  failed: "Failed",
  archived: "Archived",
};

export interface SessionStatusGlyphProps {
  status: SessionLifecycle;
  /** Replace the lifecycle dot with an accent pin glyph. */
  pinned?: boolean;
  className?: string;
}

/**
 * A small status glyph for a session row: either a lifecycle dot or, when
 * pinned, an accent pin replacement. Sized to sit inside a row's leading or
 * trailing slot.
 */
export function SessionStatusGlyph({
  status,
  pinned = false,
  className,
}: SessionStatusGlyphProps) {
  if (pinned) {
    return (
      <span
        className={cn(
          "inline-flex h-2 w-2 shrink-0 items-center justify-center text-accent",
          className,
        )}
        role="img"
        aria-label="Pinned"
      >
        <Pin className="h-2.5 w-2.5 fill-current" strokeWidth={1.6} />
      </span>
    );
  }

  return (
    <span
      className={cn("inline-flex", className)}
      role="img"
      aria-label={SESSION_STATUS_LABEL[status]}
    >
      <StatusDot status={LIFECYCLE_TO_STATUS[status]} />
    </span>
  );
}
