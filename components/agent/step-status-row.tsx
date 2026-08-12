import * as React from "react";
import { cn } from "@/lib/utils";
import { formatDurationShort } from "@/lib/format-duration";
import { Spinner } from "@/components/loaders/spinner";
import type { StatusType } from "./status-types";
import { STATUS_ICON } from "./status-meta";

export type StepStatus = StatusType;

const ICON: Record<StepStatus, React.ComponentType<{ className?: string; strokeWidth?: number }>> = STATUS_ICON;

const TONE: Record<StepStatus, { ring: string; fill: string; fg: string }> = {
  pending: {
    ring: "border-border-default",
    fill: "bg-surface",
    fg: "text-tertiary",
  },
  running: {
    ring: "border-accent/60",
    fill: "bg-accent-soft",
    fg: "text-accent",
  },
  success: {
    ring: "border-success-strong/50",
    fill: "bg-success-soft",
    fg: "text-success-strong",
  },
  error: {
    ring: "border-danger-strong/50",
    fill: "bg-danger-soft",
    fg: "text-danger-strong",
  },
  skipped: {
    ring: "border-border-soft",
    fill: "bg-surface-muted",
    fg: "text-tertiary",
  },
  paused: {
    ring: "border-warning-fg/40",
    fill: "bg-warning-bg",
    fg: "text-warning-fg",
  },
};

export interface StepStatusRowProps {
  index?: number;
  title: string;
  description?: string;
  status: StepStatus;
  durationMs?: number;
  meta?: React.ReactNode;
  connector?: "none" | "top" | "bottom" | "both";
  active?: boolean;
  className?: string;
}

export function StepStatusRow({
  index,
  title,
  description,
  status,
  durationMs,
  meta,
  connector = "none",
  active = false,
  className,
}: StepStatusRowProps) {
  const tone = TONE[status];
  const Icon = ICON[status];
  const duration = durationMs === undefined ? null : formatDurationShort(durationMs);

  return (
    <div className={cn("relative flex gap-3", className)}>
      {/* Icon column: items-start keeps the icon at top; mt-[3px] vertically
          centres the h-6 icon circle against the title's first text line. */}
      <div className="relative mt-[3px] flex w-6 flex-col items-center">
        {(connector === "top" || connector === "both") && (
          <span
            className={cn(
              "absolute -top-[5px] h-[5px] w-px",
              status === "success" || status === "running"
                ? "bg-border-default"
                : "bg-border-soft",
            )}
          />
        )}
        <span
          className={cn(
            "relative z-10 grid h-6 w-6 place-items-center rounded-full border text-[10px] font-semibold tabular-nums transition-colors",
            tone.ring,
            tone.fill,
            tone.fg,
          )}
        >
          {index !== undefined && status === "pending" ? (
            // leading-none + a half-pixel nudge optically centres the bare
            // digit in the circle — grid centring alone leaves it a touch high.
            <span className="translate-y-[0.5px] leading-none">{index}</span>
          ) : status === "running" ? (
            <Spinner size="sm" />
          ) : (
            <Icon className="h-3 w-3" strokeWidth={2.2} />
          )}
        </span>
        {(connector === "bottom" || connector === "both") && (
          <span
            className={cn(
              "mt-1 w-px flex-1",
              status === "success" ? "bg-border-default" : "bg-border-soft",
            )}
          />
        )}
      </div>

      <div
        className={cn(
          "min-w-0 flex-1 rounded-md border border-transparent px-2 py-1.5 transition-colors",
          active && "border-border-soft bg-surface",
        )}
      >
        <div className="flex items-center gap-2">
          <span className="truncate text-[12px] font-medium text-primary">
            {title}
          </span>
          {duration && (
            <span className="text-[11px] tabular-nums text-tertiary">
              · {duration}
            </span>
          )}
          {meta && <span className="ml-auto flex items-center gap-2">{meta}</span>}
        </div>
        {description && (
          <p className="mt-0.5 truncate text-[11px] leading-4 text-tertiary">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
