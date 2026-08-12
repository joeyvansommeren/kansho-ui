import * as React from "react";
import { Boxes, Hash, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/agent/status-pill";
import { TASK_META, type TaskState } from "./task-types";

export interface TaskEnvelopeArtifact {
  id: string;
  label: string;
}

export interface TaskEnvelopeCardProps {
  /** Task identifier — rendered as a monospace handle. */
  taskId: string;
  /** Context / session / mission grouping id this task belongs to. */
  contextId: string;
  /** The agent that owns this task. */
  owner: { name: string; role?: string };
  state: TaskState;
  /** The input message that opened the task. */
  input: string;
  /** Generated artifacts attached to the envelope. */
  artifacts?: TaskEnvelopeArtifact[];
  /** Freeform key/value metadata, e.g. priority, deadline. */
  metadata?: { label: string; value: string }[];
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * A task "envelope" — the A2A-style unit of work. It pairs the routing header
 * (ids, owner, lifecycle state) with the payload (input message, artifacts,
 * metadata) so a buyer can see the whole task at a glance.
 */
export function TaskEnvelopeCard({
  taskId,
  contextId,
  owner,
  state,
  input,
  artifacts,
  metadata,
  selected = false,
  onClick,
  className,
}: TaskEnvelopeCardProps) {
  const meta = TASK_META[state];

  const cardClassName = cn(
    "flex flex-col gap-3 p-4 transition-colors",
    onClick && "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
    selected
      ? "border-accent ring-2 ring-accent/20"
      : "border-border-soft hover:border-border-default",
    className,
  );

  const cardBody = (
    <>
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            <span className="inline-flex min-w-0 max-w-full items-center gap-1 text-secondary">
              <Hash className="h-3 w-3 shrink-0" strokeWidth={2} />
              <span className="truncate">{taskId}</span>
            </span>
            <span className="inline-flex min-w-0 max-w-full items-center gap-1">
              <Boxes className="h-3 w-3 shrink-0" strokeWidth={2} />
              <span className="truncate">{contextId}</span>
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <AgentDot tone="blue" size="sm" />
            <span className="truncate text-[12px] font-medium text-primary">
              {owner.name}
            </span>
            {owner.role && (
              <span className="truncate font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
                {owner.role}
              </span>
            )}
          </div>
        </div>
        <StatusPill status={meta.pill} label={meta.label} />
      </header>

      {/* §13 card-within-card: inner payload panel steps down to rounded-md. */}
      <div className="flex items-start gap-2 rounded-md bg-surface-muted/50 px-3 py-2">
        <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
        <p className="text-pretty text-[12px] leading-snug text-secondary">{input}</p>
      </div>

      {artifacts && artifacts.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            Artifacts
          </span>
          {artifacts.map((a) => (
            <span
              key={a.id}
              className="inline-flex max-w-[200px] items-center rounded-md border border-border-soft bg-surface px-1.5 py-0.5 text-[11px] text-secondary"
            >
              {/* truncate must sit on the text node, not the flex container,
                  for the ellipsis to actually render. */}
              <span className="truncate">{a.label}</span>
            </span>
          ))}
        </div>
      )}

      {metadata && metadata.length > 0 && (
        <dl className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border-soft pt-2.5 text-[11px] tabular-nums">
          {metadata.map((m) => (
            <div key={m.label} className="inline-flex items-center gap-1">
              <dt className="text-tertiary">{m.label}</dt>
              <dd className="font-medium text-secondary">{m.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );

  return (
    <Card asChild={!!onClick} variant="surface" className={cardClassName}>
      {onClick ? (
        <button type="button" onClick={onClick} aria-pressed={selected} className="text-left">
          {cardBody}
        </button>
      ) : (
        <div>{cardBody}</div>
      )}
    </Card>
  );
}
