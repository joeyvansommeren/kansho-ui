import * as React from "react";
import {
  ArrowUpCircle,
  Pencil,
  PlusCircle,
  Trash2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Time } from "@/components/ui/time";

export type MemoryEventKind =
  | "created"
  | "reinforced"
  | "corrected"
  | "deprecated"
  | "deleted";

export interface MemoryTimelineEvent {
  id: string;
  kind: MemoryEventKind;
  /** What happened, in one line. */
  summary: string;
  /** Machine-parseable values (ISO/epoch/Date) tick live; freeform display
   * strings render untouched. */
  timestamp: string | number | Date;
  /** Optional source / actor attribution. */
  actor?: string;
}

export interface MemoryTimelineProps {
  events: MemoryTimelineEvent[];
  className?: string;
}

const KIND_META: Record<
  MemoryEventKind,
  { Icon: LucideIcon; label: string; ring: string; fg: string }
> = {
  created: { Icon: PlusCircle, label: "Created", ring: "bg-success-soft", fg: "text-success-strong" },
  reinforced: { Icon: ArrowUpCircle, label: "Reinforced", ring: "bg-accent-soft", fg: "text-accent" },
  corrected: { Icon: Pencil, label: "Corrected", ring: "bg-warning-bg", fg: "text-warning-fg" },
  deprecated: { Icon: XCircle, label: "Deprecated", ring: "bg-surface-muted", fg: "text-tertiary" },
  deleted: { Icon: Trash2, label: "Deleted", ring: "bg-danger-soft", fg: "text-danger-strong" },
};

export function MemoryTimeline({ events, className }: MemoryTimelineProps) {
  return (
    <ol className={cn("flex flex-col", className)}>
      {events.map((e, i) => {
        const meta = KIND_META[e.kind];
        const Icon = meta.Icon;
        const last = i === events.length - 1;
        return (
          <li
            key={e.id}
            className="animate-enter-up flex gap-3"
            // One-shot stagger on first mount; stable keys mean rows never
            // replay. Capped so long histories don't queue forever.
            style={{ animationDelay: `${Math.min(i, 5) * 40}ms` }}
          >
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "inline-grid h-6 w-6 place-items-center rounded-full",
                  meta.ring,
                  meta.fg,
                )}
              >
                <Icon className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
              </span>
              {!last && <span className="my-1 w-px flex-1 bg-border-default" aria-hidden="true" />}
            </div>
            <div className={cn("min-w-0 flex-1", last ? "pb-0" : "pb-3")}>
              {/* pt-0.5 optically centres the 12px label row on the 24px glyph */}
              <div className="flex flex-wrap items-baseline gap-x-2 pt-0.5">
                <span className={cn("text-[12px] font-medium", meta.fg)}>{meta.label}</span>
                <Time value={e.timestamp} className="text-[10px] text-tertiary" />
              </div>
              <p className="text-pretty text-[12px] leading-[17px] text-secondary">{e.summary}</p>
              {e.actor && (
                <p className="mt-0.5 font-mono text-[10px] text-tertiary">{e.actor}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
