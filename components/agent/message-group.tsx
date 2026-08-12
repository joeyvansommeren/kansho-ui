import * as React from "react";
import { cn } from "@/lib/utils";
import type { MessageBubbleProps } from "./message-bubble";

export interface MessageGroupProps {
  /**
   * Consecutive same-author `MessageBubble` elements. The first keeps its
   * author/timestamp header; the rest are cloned with `hideHeader` so the
   * header renders exactly once for the whole burst.
   */
  children: React.ReactNode;
  className?: string;
}

/**
 * Thread coalescing: wraps a run of same-author `MessageBubble`s and shows the
 * author/timestamp header once, suppressing it on the later bubbles. On a real
 * thread this reclaims the vertical space a repeated header + gap would eat on
 * every follow-up line (design.md §10 spacing rhythm). It does not enforce that
 * the children share an author — that is the caller's grouping decision.
 */
export function MessageGroup({ children, className }: MessageGroupProps) {
  const bubbles = React.Children.toArray(children).filter(
    React.isValidElement,
  ) as React.ReactElement<MessageBubbleProps>[];

  return (
    <div className={cn("flex flex-col", className)}>
      {bubbles.map((bubble, index) =>
        index === 0
          ? bubble
          : React.cloneElement(bubble, { hideHeader: true }),
      )}
    </div>
  );
}

export interface DayDividerProps {
  /** The date label, e.g. "Today", "Yesterday", "July 8". */
  label: string;
  className?: string;
}

/**
 * A quiet centred date rule for thread date breaks — a hairline on either side
 * of a small uppercase label. Announced as a separator so assistive tech reads
 * the boundary rather than a stray line.
 */
export function DayDivider({ label, className }: DayDividerProps) {
  return (
    <div
      role="separator"
      aria-label={label}
      className={cn("flex items-center gap-3 py-2", className)}
    >
      <span className="h-px flex-1 bg-border-soft" />
      <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
        {label}
      </span>
      <span className="h-px flex-1 bg-border-soft" />
    </div>
  );
}
