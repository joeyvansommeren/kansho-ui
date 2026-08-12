import * as React from "react";
import {
  ArrowRightLeft,
  CheckCircle2,
  CircleDot,
  PauseCircle,
  Play,
  UserCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Time } from "@/components/ui/time";

export type ActivityActorKind = "agent" | "user" | "system";

export type ActivityChange =
  | "created"
  | "started"
  | "state-change"
  | "paused"
  | "handed-off"
  | "approved"
  | "completed"
  | "failed";

interface ChangeMeta {
  Icon: LucideIcon;
  tone: string;
}

const CHANGE_META: Record<ActivityChange, ChangeMeta> = {
  created: { Icon: CircleDot, tone: "text-tertiary" },
  started: { Icon: Play, tone: "text-accent" },
  "state-change": { Icon: CircleDot, tone: "text-accent" },
  paused: { Icon: PauseCircle, tone: "text-warning-fg" },
  "handed-off": { Icon: ArrowRightLeft, tone: "text-accent" },
  approved: { Icon: UserCheck, tone: "text-success-strong" },
  completed: { Icon: CheckCircle2, tone: "text-success-strong" },
  failed: { Icon: XCircle, tone: "text-danger-strong" },
};

export interface ActivityReceiptEntry {
  id: string;
  change: ActivityChange;
  /** Who triggered the change. */
  actor: string;
  actorKind?: ActivityActorKind;
  /** What happened, in plain language. */
  summary: string;
  /** Why it happened — the reason / justification. */
  reason?: string;
  /** When it happened. Machine-parseable values (ISO/epoch/Date) tick live;
   * freeform display strings render untouched. */
  at: string | number | Date;
}

export interface TaskActivityReceiptProps {
  title?: string;
  entries: ActivityReceiptEntry[];
  className?: string;
}

/**
 * A durable, append-only log of who changed a task's state and why. Each entry
 * pairs the actor and change with an optional reason, so the buyer can present
 * an auditable receipt rather than an opaque status flip.
 */
export function TaskActivityReceipt({
  title = "Activity receipt",
  entries,
  className,
}: TaskActivityReceiptProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border-soft bg-surface p-3",
        className,
      )}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
        {title}
      </span>
      <ol className="mt-2 flex flex-col">
        {entries.map((entry, i) => {
          const meta = CHANGE_META[entry.change];
          const Icon = meta.Icon;
          const last = i === entries.length - 1;
          return (
            <li key={entry.id} className="flex gap-2.5">
              <div className="flex flex-col items-center">
                {/* mt-px optically centres the 16px glyph on the actor line. */}
                <Icon className={cn("mt-px h-4 w-4 shrink-0", meta.tone)} strokeWidth={1.8} />
                {!last && <span className="my-0.5 w-px flex-1 bg-border-soft" />}
              </div>
              <div className={cn("min-w-0 flex-1", !last && "pb-3")}>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-[12px] font-medium text-primary">
                    {entry.actor}
                  </span>
                  {entry.actorKind && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
                      {entry.actorKind}
                    </span>
                  )}
                  <Time
                    value={entry.at}
                    className="ml-auto shrink-0 text-[10px] text-tertiary"
                  />
                </div>
                <p className="text-pretty text-[12px] leading-snug text-secondary">{entry.summary}</p>
                {entry.reason && (
                  <p className="mt-0.5 text-pretty text-[11px] italic leading-snug text-tertiary">
                    {entry.reason}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
