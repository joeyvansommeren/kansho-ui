import * as React from "react";
import { cn } from "@/lib/utils";
import { Time } from "@/components/ui/time";
import { StatusDot } from "@/components/agent/status-dot";
import { STATUS_LABEL } from "@/components/agent/status-meta";
import type { StatusType } from "@/components/agent/status-types";

export interface ActivityEvent {
  id: string;
  /** running · success (completed) · error (failed) · skipped · paused · pending. */
  status: StatusType;
  /** Who acted. */
  agent: string;
  /** The verb phrase, e.g. "merged", "requested approval for". */
  action: string;
  /** Optional artifact or resource the action touched. Rendered monospace. */
  target?: string;
  /** Short relative or absolute time, e.g. "12s ago" or "14:02". */
  time: string;
  /**
   * A real timestamp (Date / ISO string / epoch ms). When present it drives a
   * live, auto-ticking relative label via `Time` and `time` is ignored.
   */
  timestamp?: Date | string | number;
}

export interface ActivityFeedRowProps {
  event: ActivityEvent;
  className?: string;
}

/**
 * One line in the feed: a status-coloured dot, who did what to which artifact,
 * and when. Dense by design — many of these stack inside a group.
 */
export function ActivityFeedRow({ event, className }: ActivityFeedRowProps) {
  // A failed action must not rely on the dot's colour alone — tint the action
  // and target text with the danger fg so it reads without colour vision.
  const isError = event.status === "error";
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 px-3 py-2 text-[12px] last:border-b-0",
        className,
      )}
    >
      {/* Height matches the title's line-height (12px * leading-snug ≈ 16px) */}
      <span className="flex h-4 items-center">
        <StatusDot status={event.status} aria-label={STATUS_LABEL[event.status]} />
      </span>
      <p className={cn("min-w-0 flex-1 leading-snug", isError ? "text-danger-fg" : "text-secondary")}>
        <span className="font-medium text-primary">{event.agent}</span>{" "}
        {event.action}
        {event.target && (
          <>
            {" "}
            <span className={cn("break-all font-mono text-[11px]", isError ? "text-danger-fg" : "text-primary")}>
              {event.target}
            </span>
          </>
        )}
      </p>
      {event.timestamp !== undefined ? (
        <Time
          value={event.timestamp}
          className="shrink-0 text-[11px] text-tertiary"
        />
      ) : (
        <time className="shrink-0 tabular-nums text-[11px] text-tertiary">
          {event.time}
        </time>
      )}
    </div>
  );
}

export interface ActivityFeedGroupProps {
  /** Section heading, e.g. "Today", "Yesterday", "Mon 25 May". */
  label: string;
  events: ActivityEvent[];
  /** Hide the per-group event count in the header. */
  hideCount?: boolean;
  className?: string;
}

/**
 * A dated cluster of activity. The header carries the group label and a count
 * so an operator can scan volume per period without reading every row.
 */
export function ActivityFeedGroup({
  label,
  events,
  hideCount = false,
  className,
}: ActivityFeedGroupProps) {
  return (
    <section className={cn("flex flex-col", className)}>
      <header className="sticky top-0 z-[1] flex items-center justify-between gap-2 border-b border-border-soft bg-surface/95 px-3 py-1.5 backdrop-blur">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-tertiary">
          {label}
        </span>
        {!hideCount && (
          <span className="tabular-nums text-[10px] text-tertiary">
            {events.length} {events.length === 1 ? "event" : "events"}
          </span>
        )}
      </header>
      <div className="divide-y divide-border-soft">
        {events.map((event) => (
          <ActivityFeedRow key={event.id} event={event} />
        ))}
      </div>
    </section>
  );
}

export interface ActivityFeedProps {
  groups: ActivityFeedGroupProps[];
  className?: string;
}

/** Convenience wrapper: a bordered surface holding several dated groups. */
export function ActivityFeed({ groups, className }: ActivityFeedProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      {groups.map((group) => (
        <ActivityFeedGroup key={group.label} {...group} />
      ))}
    </div>
  );
}
