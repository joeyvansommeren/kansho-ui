import * as React from "react";
import { cn } from "@/lib/utils";
import { formatCompactNumber } from "@/lib/format-number";

export type MeterTone = "neutral" | "accent" | "warning" | "danger" | "success";

export interface ProgressMeterProps {
  label: string;
  value: number;
  max: number;
  unit?: string;
  format?: (n: number) => string;
  thresholds?: { warning?: number; danger?: number }; // 0..1 fractions of max
  tone?: MeterTone;
  /**
   * Base tone while below thresholds. Threshold crossings still escalate to
   * warning/danger on top of it. Use this (instead of `tone`) when you want a
   * quiet default — e.g. neutral grey — that still goes amber/red near the cap.
   * Ignored when `tone` is set, since `tone` hard-overrides escalation.
   */
  fallbackTone?: MeterTone;
  size?: "sm" | "md";
  hint?: React.ReactNode;
  className?: string;
}

const BAR_TONE: Record<MeterTone, string> = {
  neutral: "bg-tertiary",
  accent: "bg-accent",
  warning: "bg-warning-bar",
  danger: "bg-danger-strong",
  success: "bg-success-strong",
};

const TEXT_TONE: Record<MeterTone, string> = {
  neutral: "text-secondary",
  accent: "text-accent",
  warning: "text-warning-fg",
  danger: "text-danger-strong",
  success: "text-success-strong",
};

function defaultFormat(n: number) {
  return formatCompactNumber(n);
}

function pickTone(
  ratio: number,
  thresholds?: { warning?: number; danger?: number },
  fallback: MeterTone = "accent",
): MeterTone {
  if (thresholds?.danger !== undefined && ratio >= thresholds.danger) {
    return "danger";
  }
  if (thresholds?.warning !== undefined && ratio >= thresholds.warning) {
    return "warning";
  }
  return fallback;
}

export function ProgressMeter({
  label,
  value,
  max,
  unit,
  format = defaultFormat,
  thresholds,
  tone,
  fallbackTone,
  size = "md",
  hint,
  className,
}: ProgressMeterProps) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const pct = ratio * 100;
  const resolvedTone = tone ?? pickTone(ratio, thresholds, fallbackTone ?? "accent");

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
          {label}
        </span>
        <span
          className={cn(
            "text-[12px] tabular-nums transition-colors",
            TEXT_TONE[resolvedTone],
          )}
        >
          <span className="font-medium">{format(value)}</span>
          <span className="text-tertiary"> / {format(max)}</span>
          {unit && (
            <span className="ml-0.5 text-[11px] text-tertiary">{unit}</span>
          )}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-surface-muted",
          size === "sm" ? "h-1" : "h-1.5",
        )}
      >
        {thresholds?.warning !== undefined && (
          <span
            className="absolute inset-y-0 w-[1.5px] bg-border-default/90"
            style={{ left: `${thresholds.warning * 100}%` }}
            aria-hidden
          />
        )}
        {thresholds?.danger !== undefined && (
          <span
            className="absolute inset-y-0 w-[1.5px] bg-danger-strong/75"
            style={{ left: `${thresholds.danger * 100}%` }}
            aria-hidden
          />
        )}
        <div
          // background-color joins width so a threshold crossing re-tints
          // the fill as smoothly as it grows.
          className={cn(
            "h-full rounded-full transition-[width,background-color] duration-200 ease-out",
            BAR_TONE[resolvedTone],
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      {hint && (
        <p className="mt-1 text-pretty text-[11px] leading-4 text-tertiary">{hint}</p>
      )}
    </div>
  );
}
