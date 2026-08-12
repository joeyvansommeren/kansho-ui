"use client";

import * as React from "react";
import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import { InteractiveContainer } from "@/components/ui/interactive-container";
import { StatusDot } from "@/components/agent/status-dot";
import { Time } from "@/components/ui/time";
import type { StatusType } from "@/components/agent/status-types";
import type { AgentSession, RunStatus, SessionRun } from "./workspace-types";

export interface AgentSessionRowProps {
  session: AgentSession;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * A single row in the workspace session list. Quiet by default; the selected
 * row binds the semantic accent-soft selection tint. A running session shows
 * a braille loader, unread sessions show a small numeric badge.
 */
export function AgentSessionRow({
  session,
  selected = false,
  onClick,
  className,
}: AgentSessionRowProps) {
  const Icon = session.icon ?? MessageSquare;
  const unread = session.unread ?? 0;
  const hasUnread = !session.running && unread > 0;

  // Pop the badge only when the count crosses 0 → n, not on first paint and
  // not on n → m updates — a quiet zoom-from-0.75, per the motion brief.
  const [lastUnread, setLastUnread] = React.useState(unread);
  const [popUnread, setPopUnread] = React.useState(false);
  if (unread !== lastUnread) {
    setPopUnread(lastUnread === 0 && unread > 0);
    setLastUnread(unread);
  }

  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      className={cn(
        "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
        selected
          ? "bg-accent-soft text-primary"
          : "text-secondary hover:bg-surface-hover hover:text-primary",
        className,
      )}
    >
      <span
        className={cn(
          "mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded-md",
          selected ? "bg-accent-soft text-accent" : "bg-surface-muted text-icon-muted",
        )}
      >
        <Icon className="h-3 w-3" strokeWidth={1.8} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "truncate text-[12px] font-medium",
              selected ? "text-primary" : "text-secondary",
            )}
          >
            {session.title}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-tertiary">
          <span className="truncate">{session.workspace}</span>
          {session.time !== undefined && (
            <>
              {/* text-tertiary, not a border token — border colours are near-invisible as text in light mode */}
              <span aria-hidden className="text-tertiary">
                ·
              </span>
              <Time value={session.time} className="shrink-0" />
            </>
          )}
        </div>
      </div>

      <span className="mt-0.5 inline-flex h-4 shrink-0 items-center">
        {session.running ? (
          <BrailleLoader
            className="text-[12px] text-accent"
            aria-label="Running"
          />
        ) : hasUnread ? (
          <Badge
            variant="numeric"
            tone="accent"
            emphasis="solid"
            className={cn(
              popUnread &&
                "motion-safe:animate-in fade-in-0 zoom-in-75 duration-200 ease-out-quint",
            )}
          >
            {session.unread}
          </Badge>
        ) : null}
      </span>
    </InteractiveContainer>
  );
}

/** Run status → shared agent status tone, so runs speak the same colour language. */
const RUN_STATUS_TO_STATUS: Record<RunStatus, StatusType> = {
  running: "running",
  done: "success",
  failed: "error",
};

const RUN_STATUS_LABEL: Record<RunStatus, string> = {
  running: "Running",
  done: "Done",
  failed: "Failed",
};

export interface AgentSessionRunRowProps {
  run: SessionRun;
  /**
   * 1-based position within the session, used for the default "Run {n}" label.
   * Optional — when omitted, the row falls back to `run.label`, so a direct
   * consumer need not track array position.
   */
  ordinal?: number;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  /** Inline style passthrough — e.g. a staggered `animationDelay` from the rail. */
  style?: React.CSSProperties;
}

/**
 * A child run row beneath a session in the rail. Quieter than the session row:
 * a small ordinal label and time, with a trailing status dot only when the run
 * is running (a live pulse) or failed (red). A finished run shows nothing, so
 * the column reads at a glance — most rows blank, the live one pulsing. The
 * selected run binds the accent-soft selection tint, matching the session row.
 */
export function AgentSessionRunRow({
  run,
  ordinal,
  selected = false,
  onClick,
  className,
  style,
}: AgentSessionRunRowProps) {
  const status = run.status ?? "done";
  const showDot = status === "running" || status === "failed";
  const label = run.label ?? (ordinal != null ? `Run ${ordinal}` : "Run");

  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      style={style}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[11px] transition-colors",
        selected
          ? "bg-accent-soft text-primary"
          : "text-tertiary hover:bg-surface-hover hover:text-secondary",
        className,
      )}
    >
      <span
        className={cn(
          "truncate font-medium",
          selected ? "text-primary" : "text-secondary",
        )}
      >
        {label}
      </span>
      {run.time !== undefined && (
        <>
          <span aria-hidden className="text-tertiary">
            ·
          </span>
          <Time value={run.time} className="shrink-0 text-tertiary" />
        </>
      )}
      <span className="ml-auto inline-flex h-3.5 shrink-0 items-center">
        {showDot && (
          <StatusDot
            status={RUN_STATUS_TO_STATUS[status]}
            size="h-1.5 w-1.5"
            aria-label={RUN_STATUS_LABEL[status]}
          />
        )}
      </span>
    </InteractiveContainer>
  );
}
