import * as React from "react";
import { RefreshCw, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { CostChip } from "@/components/agent/cost-chip";
import { ProgressMeter } from "@/components/agent/progress-meter";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";

export interface ProcessFrame {
  id: string;
  label: string;
  /** Where in the run this frame sits — e.g. "tool:bash" or "agent:plan". */
  kind: string;
  /** Most recent activity ts. */
  startedAt?: string;
  duration?: string;
  status: ToolStatus;
  depth?: number;
}

export interface AgentProcessInspectorProps {
  pid: string;
  agent: { name: string; model: string };
  status: ToolStatus;
  hostname?: string;
  startedAt?: string;
  uptime?: string;
  cpuPct?: number; // 0..1
  memUsed?: number; // MB
  memMax?: number; // MB
  netIn?: string;
  netOut?: string;
  openFiles?: number;
  /** Active call stack — most recent frame on top. */
  stack: ProcessFrame[];
  /** Recent events line — small log preview. */
  recent?: { ts: string; level: "info" | "warn" | "error"; message: string }[];
  tokens?: number;
  cost?: number;
  /** Restart the process. Renders a "Restart" action in the header. */
  onRestart?: () => void;
  /** Hand the run to a human. Renders an "Escalate" action in the header. */
  onEscalate?: () => void;
  /** Terminate the process. Renders a two-click "Kill" confirm in the header. */
  onKill?: () => void;
  className?: string;
}

const LEVEL_TONE = {
  info: "text-secondary",
  warn: "text-warning-fg",
  error: "text-danger-strong",
} as const;

export function AgentProcessInspector({
  pid,
  agent,
  status,
  hostname,
  startedAt,
  uptime,
  cpuPct,
  memUsed,
  memMax,
  netIn,
  netOut,
  openFiles,
  stack,
  recent,
  tokens,
  cost,
  onRestart,
  onEscalate,
  onKill,
  className,
}: AgentProcessInspectorProps) {
  const cpuPctNum = typeof cpuPct === "number" ? Math.round(cpuPct * 100) : null;
  const hasActions = onRestart || onEscalate || onKill;
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-border-soft px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-balance text-[14px] font-semibold text-primary">{agent.name}</h3>
            <StatusPill status={status} />
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
              pid {pid}
            </span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-tertiary">
            <span className="font-mono">{agent.model}</span>
            {hostname && <span className="font-mono">{hostname}</span>}
            {startedAt && <span>started {startedAt}</span>}
            {uptime && <span>{uptime} uptime</span>}
          </div>
        </div>
        {(tokens || cost) && <CostChip tokens={tokens} cost={cost} />}
        {hasActions && (
          // A diagnosed process now offers the operator a next step in place.
          // Kill terminates a live process, so it goes through the two-click
          // confirm (danger ring) — restart and escalate are non-destructive.
          <div className="flex items-center gap-1.5">
            {onRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="press-feedback inline-flex h-7 items-center gap-1 rounded-sm border border-border-soft bg-surface px-2 text-[11px] font-medium text-primary outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <RefreshCw className="h-3 w-3" strokeWidth={2} /> Restart
              </button>
            )}
            {onEscalate && (
              <button
                type="button"
                onClick={onEscalate}
                className="press-feedback inline-flex h-7 items-center gap-1 rounded-sm px-2 text-[11px] font-medium text-secondary outline-none hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <UserCheck className="h-3 w-3" strokeWidth={2} /> Escalate
              </button>
            )}
            {onKill && (
              <InlineConfirmButton
                idleLabel="Kill"
                confirmLabel="Confirm kill?"
                onConfirm={onKill}
                size="xs"
                className="press-feedback"
              />
            )}
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 gap-4 px-4 py-3 sm:grid-cols-3">
        {cpuPctNum !== null && (
          <ProgressMeter
            label="CPU"
            value={cpuPctNum}
            max={100}
            unit="%"
            thresholds={{ warning: 0.7, danger: 0.9 }}
            size="sm"
          />
        )}
        {typeof memUsed === "number" && typeof memMax === "number" && (
          <ProgressMeter
            label="Memory"
            value={memUsed}
            max={memMax}
            unit="MB"
            thresholds={{ warning: 0.75, danger: 0.92 }}
            size="sm"
          />
        )}
        <div className="grid grid-cols-3 gap-2 text-[11px] text-secondary">
          {typeof openFiles === "number" && (
            <div>
              <div className="text-[10px] uppercase tracking-[0.06em] text-tertiary">FDs</div>
              <div className="tabular-nums">{openFiles}</div>
            </div>
          )}
          {netIn && (
            <div>
              <div className="text-[10px] uppercase tracking-[0.06em] text-tertiary">↓ in</div>
              <div className="tabular-nums">{netIn}</div>
            </div>
          )}
          {netOut && (
            <div>
              <div className="text-[10px] uppercase tracking-[0.06em] text-tertiary">↑ out</div>
              <div className="tabular-nums">{netOut}</div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-border-soft px-4 py-3 lg:grid-cols-2">
        <div>
          <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-tertiary">
            Call stack
          </h4>
          <ol className="flex flex-col gap-0.5 rounded-md border border-border-soft bg-surface-hover p-1.5 font-mono text-[11px]">
            {stack.map((frame, i) => (
              <li
                key={frame.id}
                className={cn(
                  "flex items-center gap-2 rounded-sm px-2 py-1",
                  // Active frame binds the alpha-encoded selection tint.
                  i === 0 ? "bg-accent-soft text-primary" : "text-secondary",
                )}
              >
                <span className="w-6 shrink-0 text-right text-[10px] tabular-nums text-tertiary">
                  #{stack.length - i}
                </span>
                <span className="shrink-0 rounded-sm bg-surface px-1 text-[9px] uppercase text-tertiary">
                  {frame.kind}
                </span>
                <span className="truncate">{frame.label}</span>
                <span className="ml-auto inline-flex shrink-0 items-center gap-1.5">
                  {frame.duration && (
                    <span className="text-[10px] tabular-nums text-tertiary">{frame.duration}</span>
                  )}
                  <StatusPill status={frame.status} />
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h4 className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-tertiary">
            Recent
          </h4>
          <div className="max-h-[200px] overflow-y-auto rounded-md border border-border-soft bg-surface-hover font-mono text-[11px]">
            {recent && recent.length > 0 ? (
              recent.map((r, i) => (
                <div
                  key={`${r.ts}-${i}`}
                  className="flex gap-2 border-b border-border-soft px-2 py-1 last:border-b-0"
                >
                  <span className="w-[88px] shrink-0 text-tertiary tabular-nums">{r.ts}</span>
                  <span className={cn("truncate", LEVEL_TONE[r.level])}>{r.message}</span>
                </div>
              ))
            ) : (
              <p className="px-2 py-3 text-pretty text-[11px] text-tertiary">No recent events.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
