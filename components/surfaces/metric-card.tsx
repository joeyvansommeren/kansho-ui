import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { MiniChart, type MiniChartProps } from "./mini-chart";
import { metricLabelClass, metricValueClass } from "./metric-card-tokens";

type MetricCardVariant = "surface" | "muted" | "outline";
type MetricCardDensity = "default" | "compact";

export interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  delta?: number;
  deltaLabel?: string;
  invertDelta?: boolean;
  hint?: string;
  series?: number[];
  trendVariant?: MiniChartProps["variant"];
  tone?: MiniChartProps["tone"];
  legend?: { label: string; value: string }[];
  trailing?: React.ReactNode;
  density?: MetricCardDensity;
  variant?: MetricCardVariant;
  className?: string;
}

function formatDelta(delta: number) {
  const abs = Math.abs(delta);
  const sign = delta > 0 ? "+" : delta < 0 ? "-" : "";
  const value = abs > 0 && abs < 0.1 ? "<0.1" : abs.toFixed(1);
  return `${sign}${value}%`;
}

export function MetricCard({
  label,
  value,
  unit,
  delta,
  deltaLabel,
  invertDelta = false,
  hint,
  series,
  trendVariant = "area",
  tone = "accent",
  legend,
  trailing,
  density = "default",
  variant = "surface",
  className,
}: MetricCardProps) {
  const direction =
    delta === undefined
      ? "flat"
      : delta > 0
        ? "up"
        : delta < 0
          ? "down"
          : "flat";
  const positiveDirection = invertDelta ? "down" : "up";
  const negativeDirection = invertDelta ? "up" : "down";
  const deltaTone =
    direction === positiveDirection
      ? "text-success-strong"
      : direction === negativeDirection
        ? "text-danger-strong"
        : "text-tertiary";
  const Icon =
    direction === "up"
      ? ArrowUpRight
      : direction === "down"
        ? ArrowDownRight
        : Minus;

  const padding = density === "compact" ? "p-3" : "p-4";
  const hasTrend = series && series.length > 0;

  const firstValue = series?.[0];
  const lastValue = series?.at(-1);

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl",
        variant === "surface" && "bg-surface shadow-card",
        variant === "muted" && "bg-surface-muted",
        variant === "outline" && "border border-border-soft",
        className,
      )}
    >
      <div className={cn(padding, hasTrend && "pb-0")}>
        <div className="flex items-center justify-between gap-2">
          <span className={cn("text-balance text-[11px]", metricLabelClass)}>{label}</span>
          {trailing}
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span
            className={cn(
              metricValueClass,
              density === "compact" ? "text-[18px]" : "text-[22px]",
            )}
          >
            {value}
          </span>
          {unit && <span className="text-[11px] text-tertiary tabular-nums">{unit}</span>}
          {delta !== undefined && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums",
                deltaTone,
              )}
            >
              <Icon className="h-3 w-3" strokeWidth={2} />
              {formatDelta(delta)}
            </span>
          )}
        </div>
        {(deltaLabel || hint) && (
          <div className="mt-0.5 text-pretty text-[11px] text-tertiary tabular-nums">
            {deltaLabel ?? hint}
          </div>
        )}
        {legend && legend.length > 0 && (
          <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border-soft pt-2">
            {legend.map((l) => (
              <div key={l.label} className="flex items-baseline gap-1.5">
                <dt className="text-[10px] text-tertiary">{l.label}</dt>
                <dd className="text-[12px] font-medium tabular-nums text-secondary">
                  {l.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {hasTrend && (
        <div className={density === "compact" ? "mt-auto pt-2" : "mt-auto pt-3"}>
          <MiniChart
            values={series}
            variant={trendVariant}
            tone={tone}
            height={density === "compact" ? 32 : 40}
            ariaLabel={`${label} trend`}
            accessibleDescription={
              firstValue !== undefined && lastValue !== undefined
                ? `${series.length} data points, starting at ${firstValue} and ending at ${lastValue}.`
                : undefined
            }
          />
        </div>
      )}
    </div>
  );
}
