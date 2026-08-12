"use client";

import * as React from "react";
import {
  Calendar,
  ChevronDown,
  Cpu,
  Hash,
  Timer,
  Coins,
  GitBranch,
  Copy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill, type ToolStatus } from "./status-pill";
import { CostChip } from "./cost-chip";
import { formatCompactNumber } from "@/lib/format-number";
import { formatDurationShort } from "@/lib/format-duration";

export interface RunStep {
  title: string;
  status: ToolStatus;
  durationMs?: number;
}

export interface RunDetailsPanelProps {
  runId: string;
  agent: string;
  status: ToolStatus;
  model?: string;
  branch?: string;
  startedAt?: string;
  durationMs?: number;
  tokensIn?: number;
  tokensOut?: number;
  costUsd?: number;
  stepCounts?: { total: number; complete: number; failed?: number };
  steps?: RunStep[];
  onCopyRunId?: (runId: string) => void;
  onOpenTrace?: () => void;
  className?: string;
}

export function RunDetailsPanel({
  runId,
  agent,
  status,
  model = "claude-opus-4.7",
  branch,
  startedAt,
  durationMs,
  tokensIn,
  tokensOut,
  costUsd,
  stepCounts,
  steps = [],
  onCopyRunId,
  onOpenTrace,
  className,
}: RunDetailsPanelProps) {
  const [stepsOpen, setStepsOpen] = React.useState(true);
  const stepsId = React.useId();

  // Stagger the steps' entrance on first mount only — the rows can only
  // remount through a manual toggle, and reopening after a collapse should
  // feel instant, not re-choreographed.
  const [stepsToggled, setStepsToggled] = React.useState(false);
  const animateSteps = !stepsToggled;

  return (
    <aside
      className={cn(
        // Fill the container, capped at the designed width — a hard w-[360px]
        // overflows when a parent grid hands the panel a narrower track.
        "w-full max-w-[360px] rounded-lg bg-surface text-[12px] text-secondary shadow-card",
        className,
      )}
    >
      <header className="border-b border-border-soft px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
            Run
          </span>
          <span className="font-mono text-[12px] text-primary">{runId}</span>
          {onCopyRunId && (
            <button
              type="button"
              onClick={() => onCopyRunId(runId)}
              aria-label="Copy run id"
              // press-feedback: a true icon push-button (§16 exception). The
              // pseudo-area lifts the 24px visual to a 40px effective target.
              className="relative ml-auto grid h-6 w-6 place-items-center rounded-sm text-icon-muted outline-none press-feedback before:absolute before:-inset-2 before:content-[''] hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Copy className="h-3 w-3" strokeWidth={2} />
            </button>
          )}
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <h3 className="text-balance text-[14px] font-semibold text-primary">{agent}</h3>
          <StatusPill status={status} />
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 px-4 py-3">
        <Row icon={Calendar} label="Started">
          <span className="tabular-nums text-secondary">{startedAt ?? "—"}</span>
        </Row>
        <Row icon={Timer} label="Duration">
            <span className="tabular-nums text-secondary">
            {formatDurationShort(durationMs)}
          </span>
        </Row>
        <Row icon={Cpu} label="Model">
          <span className="font-mono text-[11px] text-secondary">{model}</span>
        </Row>
        {branch && (
          <Row icon={GitBranch} label="Branch">
            <span className="font-mono text-[11px] text-secondary">{branch}</span>
          </Row>
        )}
        <Row icon={Hash} label="Tokens">
          <span className="tabular-nums text-secondary">
            {typeof tokensIn === "number" ? formatCompactNumber(tokensIn) : "—"} →{" "}
            {typeof tokensOut === "number" ? formatCompactNumber(tokensOut) : "—"}
          </span>
        </Row>
        <Row icon={Coins} label="Cost">
          <span className="tabular-nums text-secondary">
            {typeof costUsd === "number" ? `$${costUsd.toFixed(2)}` : "—"}
          </span>
        </Row>
      </dl>

      {stepCounts && (
        <div className="border-t border-border-soft px-4 py-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
              Progress
            </span>
            <span className="text-[11px] tabular-nums text-secondary">
              {stepCounts.complete}/{stepCounts.total}
              {stepCounts.failed ? ` · ${stepCounts.failed} failed` : ""}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out"
              style={{
                width: `${Math.round((stepCounts.complete / Math.max(1, stepCounts.total)) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {steps.length > 0 && (
        <div className="border-t border-border-soft">
          <button
            type="button"
            onClick={() => {
              setStepsToggled(true);
              setStepsOpen((v) => !v);
            }}
            aria-expanded={stepsOpen}
            aria-controls={stepsId}
            className="flex w-full items-center justify-between px-4 py-2.5 text-left outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
              Recent steps
            </span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-icon-muted transition-transform duration-200 ease-in-out-strong",
                !stepsOpen && "-rotate-90",
              )}
              strokeWidth={2}
            />
          </button>
          {stepsOpen && (
            <ul id={stepsId} className="divide-y divide-border-soft border-t border-border-soft">
              {steps.map((step, i) => (
                <li
                  key={`${step.title}-${i}`}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2",
                    animateSteps && "animate-enter-up",
                  )}
                  style={
                    animateSteps
                      ? { animationDelay: `${Math.min(i, 5) * 40}ms` }
                      : undefined
                  }
                >
                  <StatusPill status={step.status} />
                  <span className="truncate text-[12px] text-primary">
                    {step.title}
                  </span>
                  <span className="ml-auto text-[11px] tabular-nums text-tertiary">
                    {step.durationMs !== undefined
                      ? formatDurationShort(step.durationMs)
                      : "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <footer className="flex items-center justify-between border-t border-border-soft px-4 py-2.5">
        <span className="text-[11px] text-tertiary">
          {typeof tokensIn === "number" && typeof tokensOut === "number" && (
            <CostChip
              tokens={tokensIn + tokensOut}
              cost={costUsd}
              variant="muted"
            />
          )}
        </span>
        {onOpenTrace && (
          <button
            type="button"
            onClick={onOpenTrace}
            className="rounded-sm text-[11px] font-medium text-secondary outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            Open full trace →
          </button>
        )}
      </footer>
    </aside>
  );
}

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-3 w-3 text-icon-muted" strokeWidth={2} />
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {label}
        </div>
        <div className="mt-0.5 text-[12px]">{children}</div>
      </div>
    </div>
  );
}
