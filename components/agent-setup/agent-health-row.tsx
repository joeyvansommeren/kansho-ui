import * as React from "react";
import { FileText, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { StatusPill } from "@/components/agent/status-pill";
import { LIFECYCLE_META, type LifecycleState } from "./setup-states";

export interface AgentHealthItem {
  id: string;
  name: string;
  model: string;
  state: LifecycleState;
  /** Number of tasks waiting in the agent's queue. */
  queueDepth: number;
  activeTasks: number;
  /** Context window usage, 0..1. */
  contextUsage: number;
  /** Error rate, 0..1. */
  errorRate: number;
  /** Current spend rate, in dollars per hour. */
  costBurn?: number;
  /** Why the agent is unavailable — shown in the failed branch as the cause. */
  reason?: string;
}

export interface AgentHealthRowProps {
  agent: AgentHealthItem;
  /** When set and the agent is unavailable, a "Restart" action renders. */
  onRestart?: () => void;
  /** When set and the agent is unavailable, a "View logs" action renders. */
  onViewLogs?: () => void;
  className?: string;
}

/**
 * A capacity-and-health line for one agent: queue depth, active tasks,
 * context usage, error rate, current model, and cost burn. The context bar and
 * number-forward error chip escalate tone as pressure rises.
 */
export function AgentHealthRow({ agent, onRestart, onViewLogs, className }: AgentHealthRowProps) {
  const unavailable = agent.state === "failed";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border-soft px-4 py-3 last:border-b-0",
        unavailable && "opacity-60",
        className,
      )}
    >
      <div className="flex min-w-[160px] items-center gap-2.5">
        <AgentDot tone={unavailable ? "neutral" : "blue"} size="sm" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn("truncate text-[13px] font-medium", unavailable ? "text-tertiary" : "text-primary")}>{agent.name}</span>
            <StatusPill
              status={LIFECYCLE_META[agent.state].pill}
              label={unavailable ? "Unavailable" : LIFECYCLE_META[agent.state].label}
            />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            {agent.model}
          </span>
        </div>
      </div>

      {unavailable ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {/* The dead end grows a cause and a next step: why it's down, and how
              to bring it back. */}
          <span className="text-[11px] text-secondary">
            {agent.reason ?? "Health data unavailable"}
          </span>
          {onRestart && (
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1 rounded-sm text-[11px] font-medium text-accent-strong outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
              Restart
            </button>
          )}
          {onViewLogs && (
            <button
              type="button"
              onClick={onViewLogs}
              className="inline-flex items-center gap-1 rounded-sm text-[11px] font-medium text-secondary outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <FileText className="h-3 w-3" strokeWidth={1.8} />
              View logs
            </button>
          )}
        </div>
      ) : (
        <>
          <Metric label="Queue" value={agent.queueDepth} />
          <Metric label="Active" value={agent.activeTasks} />

          <Gauge label="Context" ratio={agent.contextUsage} />
          <ErrorChip ratio={agent.errorRate} />

          {typeof agent.costBurn === "number" && (
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.06em] text-tertiary">Burn</span>
              <span className="text-[12px] tabular-nums text-primary">
                ${agent.costBurn.toFixed(2)}
                <span className="text-tertiary">/h</span>
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-[0.06em] text-tertiary">{label}</span>
      <span className="text-[12px] tabular-nums text-primary">{value}</span>
    </div>
  );
}

/**
 * Error rate as a number-forward tone chip, not a bar. On a 0–100% bar a
 * critical 5% is a 4px sliver; the chip leads with the figure and reinforces
 * severity with tone (never colour alone — the number and "errors" carry it).
 */
function ErrorChip({ ratio }: { ratio: number }) {
  const pct = Math.min(100, Math.max(0, ratio * 100));
  const rounded = Math.round(pct * 10) / 10;
  const text = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
  const tone = pct >= 5 ? "danger" : pct >= 1 ? "warning" : "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
        tone === "danger" && "bg-danger-soft text-danger-fg",
        tone === "warning" && "bg-warning-bg text-warning-fg",
        tone === "neutral" && "text-tertiary",
      )}
    >
      {text}% errors
    </span>
  );
}

function Gauge({
  label,
  ratio,
  dangerFirst = false,
}: {
  label: string;
  ratio: number;
  dangerFirst?: boolean;
}) {
  const pct = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
  const hot = dangerFirst ? pct >= 5 : pct >= 85;
  const warm = dangerFirst ? pct >= 1 : pct >= 65;
  return (
    <div className="flex min-w-[88px] flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-[0.06em] text-tertiary">
        {label} <span className="tabular-nums">{pct}%</span>
      </span>
      <span
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-1 w-full overflow-hidden rounded-full bg-surface-muted"
      >
        <span
          className={cn(
            "absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-200 ease-out",
            hot ? "bg-danger-strong" : warm ? "bg-warning-fg" : "bg-accent",
          )}
          style={{ width: `${pct}%` }}
        />
      </span>
    </div>
  );
}
