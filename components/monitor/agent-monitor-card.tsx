import * as React from "react";
import { Clock, GitBranch } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { StatusPill } from "@/components/agent/status-pill";
import { CostChip } from "@/components/agent/cost-chip";
import { InteractiveContainer } from "@/components/ui/interactive-container";
import type { StatusType } from "@/components/agent/status-types";

export interface AgentMonitorItem {
  id: string;
  name: string;
  /** Role or tool type, e.g. "orchestrator", "search". */
  role?: string;
  /** Run lifecycle: pending (queued) · running · paused · success (done) · error (failed) · skipped. */
  status: StatusType;
  /** What the agent is doing right now, or the outcome if finished. */
  activity?: string;
  /** Step progress through the current plan. */
  step?: { current: number; total: number };
  /** Fraction complete, 0..1 — drives the progress bar while running. */
  progress?: number;
  /** Elapsed run time, e.g. "4m 12s". */
  elapsed?: string;
  /** Branch or workspace label. */
  branch?: string;
  /** Short relative time of the last event, e.g. "12s ago". */
  lastEventAt?: string;
  tokens?: number;
  cost?: number;
}

export interface AgentMonitorCardProps {
  agent: AgentMonitorItem;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

/** Statuses that still carry a live progress bar. */
const ACTIVE: ReadonlySet<StatusType> = new Set(["running", "paused"]);

/**
 * A single tile in a multi-agent monitoring grid. Unlike the fleet card — which
 * is about capacity (model, load, spend) — this card is about the *run*: what
 * the agent is doing now, how far through it is, and when it last moved.
 */
export function AgentMonitorCard({
  agent,
  selected = false,
  onClick,
  className,
}: AgentMonitorCardProps) {
  const showProgress =
    ACTIVE.has(agent.status) && typeof agent.progress === "number";
  const pct = showProgress ? Math.round((agent.progress ?? 0) * 100) : null;

  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      className={cn(
        "flex w-full flex-col gap-2.5 rounded-lg border bg-surface p-3 text-left transition-colors",
        selected
          ? "border-accent ring-2 ring-accent/20"
          : "border-border-soft hover:border-border-default hover:bg-surface-hover",
        className,
      )}
    >
      <header className="flex items-start gap-2">
        {/* Height matches the name's line-height so the dot sits centred on the first line */}
        <span className="flex h-[13px] items-center">
          <AgentDot tone="blue" size="md" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[13px] font-medium leading-none text-primary">
            {agent.name}
          </span>
          {agent.role && (
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
              {agent.role}
            </span>
          )}
        </div>
        <StatusPill status={agent.status} />
      </header>

      {agent.activity && (
        <p className="line-clamp-2 text-pretty text-[12px] leading-snug text-secondary">
          {agent.activity}
        </p>
      )}

      {showProgress && (
        <div className="flex items-center gap-2">
          <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-surface-muted">
            <span
              className={cn(
                // Width and tint move together so pausing re-colours as
                // smoothly as progress grows.
                "absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-200 ease-out",
                agent.status === "paused" ? "bg-warning-fg" : "bg-accent",
              )}
              style={{ width: `${pct}%` }}
            />
          </span>
          {agent.step && (
            <span className="shrink-0 font-mono text-[10px] tabular-nums text-tertiary">
              {agent.step.current}/{agent.step.total}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-tertiary">
        {agent.elapsed && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" strokeWidth={1.8} />
            <span className="tabular-nums">{agent.elapsed}</span>
          </span>
        )}
        {agent.branch && (
          <span className="inline-flex items-center gap-1 font-mono text-[10px]">
            <GitBranch className="h-3 w-3" strokeWidth={1.8} />
            {agent.branch}
          </span>
        )}
        {agent.lastEventAt && <span className="tabular-nums">{agent.lastEventAt}</span>}
        {(agent.tokens || agent.cost) && (
          <CostChip
            tokens={agent.tokens}
            cost={agent.cost}
            className="ml-auto"
          />
        )}
      </div>
    </InteractiveContainer>
  );
}
