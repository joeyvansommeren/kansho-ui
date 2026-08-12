import * as React from "react";
import { GripVertical, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { InteractiveContainer } from "@/components/ui/interactive-container";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import { StatusPill } from "@/components/agent/status-pill";
import { Time } from "@/components/ui/time";
import {
  LIFECYCLE_TO_STATUS,
  SESSION_STATUS_LABEL,
  SessionStatusGlyph,
} from "./session-status-glyph";
import type { AgentSession, SessionLifecycle } from "./workspace-types";

export interface RecentSessionRowProps {
  session: AgentSession;
  selected?: boolean;
  /** Show a drag handle in place of the status glyph (reorderable lists). */
  draggable?: boolean;
  onClick?: () => void;
  className?: string;
  /** Inline style passthrough — e.g. a staggered `animationDelay` from the list. */
  style?: React.CSSProperties;
}

/**
 * A launcher row for the Session Overview shell. Shares the quiet row
 * treatment of `AgentSessionRow` (same `InteractiveContainer`, accent-soft
 * selection, truncation), but leads with a lifecycle glyph (or drag handle)
 * and shows a trailing status icon: a braille loader while running, a status
 * pill for failed/archived. Driven entirely by the shared `AgentSession` shape.
 */
export function RecentSessionRow({
  session,
  selected = false,
  draggable = false,
  onClick,
  className,
  style,
}: RecentSessionRowProps) {
  const Icon = session.icon ?? MessageSquare;
  const status: SessionLifecycle = session.status ?? "recent";
  const accessibleStatus = session.pinned
    ? "Pinned"
    : SESSION_STATUS_LABEL[status];

  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      style={style}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
        selected
          ? "bg-accent-soft text-primary"
          : "text-secondary hover:bg-surface-hover hover:text-primary",
        className,
      )}
    >
      {/* The visual leading slot is decorative because one stable, visually
          hidden label exposes every lifecycle, including recent and pinned. */}
      <span className="inline-flex w-4 shrink-0 items-center justify-center" aria-hidden>
        {draggable ? (
          <GripVertical
            className="h-3.5 w-3.5 text-tertiary"
            strokeWidth={1.8}
          />
        ) : (
          <SessionStatusGlyph status={status} pinned={session.pinned} />
        )}
      </span>
      <span className="sr-only">{accessibleStatus}</span>

      {/* Session icon */}
      <span className="inline-grid h-5 w-5 shrink-0 place-items-center rounded-md bg-surface-muted text-icon-muted">
        <Icon className="h-3 w-3" strokeWidth={1.8} />
      </span>

      <div className="flex min-w-0 flex-1 items-baseline gap-2">
        <span
          className={cn(
            "truncate text-[12px] font-medium",
            status === "archived" ? "text-tertiary" : "text-primary",
          )}
        >
          {session.title}
        </span>
        <span className="truncate text-[11px] text-tertiary">
          {session.workspace}
        </span>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        {session.time !== undefined && (
          <Time value={session.time} className="text-[11px] text-tertiary" />
        )}
        {/* Trailing status icon */}
        <span aria-hidden>
          {status === "running" ? (
            <BrailleLoader className="text-[12px] text-accent" />
          ) : status === "failed" ? (
            <StatusPill
              status={LIFECYCLE_TO_STATUS.failed}
              label={SESSION_STATUS_LABEL.failed}
            />
          ) : status === "archived" ? (
            <StatusPill
              status={LIFECYCLE_TO_STATUS.archived}
              label={SESSION_STATUS_LABEL.archived}
            />
          ) : null}
        </span>
      </div>
    </InteractiveContainer>
  );
}
