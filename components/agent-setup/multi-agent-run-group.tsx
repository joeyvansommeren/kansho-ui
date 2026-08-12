import * as React from "react";
import { AlertTriangle, Clock, Coins, RotateCcw, Wrench, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { EmptyState } from "@/components/shell/empty-state";
import { StatusPill } from "@/components/agent/status-pill";
import { LIFECYCLE_META, type LifecycleState } from "./setup-states";

export interface ChildRun {
  id: string;
  agent: string;
  state: LifecycleState;
  /** Short note about what this child is doing. */
  task?: string;
  cost?: number;
  duration?: string;
}

export interface MultiAgentRunGroupProps {
  id: string;
  title: string;
  /** Aggregate state of the parent run. */
  state: LifecycleState;
  childRuns: ChildRun[];
  totalCost?: number;
  totalDuration?: string;
  /** Things blocking the parent run from completing. */
  blockers?: string[];
  /** When set, each blocker row gets a "Resolve" action. */
  onResolveBlocker?: (blocker: string) => void;
  /** When set, a failed child run gets a "Retry" action. */
  onRetryChild?: (id: string) => void;
  className?: string;
}

/**
 * One parent run fanned out across child agent runs. Surfaces the aggregate
 * lifecycle state, total cost and time, and any blockers holding the group up.
 */
export function MultiAgentRunGroup({
  id,
  title,
  state,
  childRuns,
  totalCost,
  totalDuration,
  blockers,
  onResolveBlocker,
  onRetryChild,
  className,
}: MultiAgentRunGroupProps) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border-soft px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {id}
        </span>
        <h3 className="text-balance text-[14px] font-semibold text-primary">{title}</h3>
        <StatusPill
          status={LIFECYCLE_META[state].pill}
          label={LIFECYCLE_META[state].label}
        />
        <div className="ml-auto flex items-center gap-3 text-[11px] text-tertiary">
          {totalDuration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" strokeWidth={1.8} />
              <span className="tabular-nums">{totalDuration}</span>
            </span>
          )}
          {typeof totalCost === "number" && (
            <span className="inline-flex items-center gap-1">
              <Coins className="h-3 w-3" strokeWidth={1.8} /><span className="tabular-nums">${totalCost.toFixed(2)}</span>
            </span>
          )}
        </div>
      </header>

      {childRuns.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No agents in this run group"
          description="Add agents to begin."
          density="panel"
        />
      ) : (
      <ul className="px-2 py-1">
        {/* One-shot staggered entrance on first mount; stable keys mean
            rerenders never replay it. Delay capped at six rows. */}
        {childRuns.map((child, index) => (
          <li
            key={child.id}
            className="flex items-center gap-2.5 rounded-md px-2 py-2 transition-colors hover:bg-surface-hover animate-enter-up"
            style={{ animationDelay: `${Math.min(index, 5) * 40}ms` }}
          >
            <span className="ml-1 h-4 w-px bg-border-default" aria-hidden />
            <AgentDot tone="blue" size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-[12px] font-medium text-primary">{child.agent}</span>
                <StatusPill
                  status={LIFECYCLE_META[child.state].pill}
                  label={LIFECYCLE_META[child.state].label}
                />
              </div>
              {child.task && (
                <p className="truncate text-[11px] text-secondary">{child.task}</p>
              )}
            </div>
            <div className="hidden shrink-0 items-center gap-2 text-[10px] text-tertiary sm:flex">
              {child.duration && <span className="tabular-nums">{child.duration}</span>}
              {typeof child.cost === "number" && (
                <span className="tabular-nums">${child.cost.toFixed(2)}</span>
              )}
            </div>
            {child.state === "failed" && onRetryChild && (
              // A failed child is no longer a dead end — retry it in place.
              <button
                type="button"
                onClick={() => onRetryChild(child.id)}
                className="inline-flex shrink-0 items-center gap-1 rounded-sm text-[11px] font-medium text-accent-strong outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
                Retry
              </button>
            )}
          </li>
        ))}
      </ul>
      )}

      {blockers && blockers.length > 0 && (
        <div className="flex flex-col gap-1 border-t border-border-soft bg-warning-bg px-4 py-2.5">
          <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.06em] text-warning-fg">
            <AlertTriangle className="h-3 w-3" strokeWidth={2} />
            Blockers
          </span>
          <ul className="flex flex-col gap-0.5">
            {blockers.map((b) => (
              <li key={b} className="flex items-center gap-2 text-[11px] text-secondary">
                <span className="min-w-0 flex-1">{b}</span>
                {onResolveBlocker && (
                  // Each blocker carries its own next step rather than sitting inert.
                  <button
                    type="button"
                    onClick={() => onResolveBlocker(b)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-sm text-[11px] font-medium text-warning-fg outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    <Wrench className="h-3 w-3" strokeWidth={1.8} />
                    Resolve
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
