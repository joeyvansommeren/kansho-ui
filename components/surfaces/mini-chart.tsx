import * as React from "react";
import { cn } from "@/lib/utils";

export interface MiniChartProps {
  values: number[];
  variant?: "line" | "area" | "bar";
  tone?: "accent" | "success" | "warning" | "danger";
  width?: number;
  height?: number;
  className?: string;
  ariaLabel?: string;
  accessibleDescription?: string;
}

const TONE_STROKE: Record<NonNullable<MiniChartProps["tone"]>, string> = {
  accent: "stroke-accent",
  success: "stroke-success-strong",
  warning: "stroke-warning-fg",
  danger: "stroke-danger-strong",
};

/* Area washes bind the alpha-encoded tint tokens (never opaque token +
   opacity) so they auto-strengthen in dark mode like every other tint. */
const TONE_FILL: Record<NonNullable<MiniChartProps["tone"]>, string> = {
  accent: "fill-accent-soft",
  success: "fill-success-soft",
  warning: "fill-warning-bg",
  danger: "fill-danger-soft",
};

const TONE_BAR: Record<NonNullable<MiniChartProps["tone"]>, string> = {
  accent: "fill-accent",
  success: "fill-success-strong",
  warning: "fill-warning-fg",
  danger: "fill-danger-strong",
};

export function MiniChart({
  values,
  variant = "line",
  tone = "accent",
  width = 120,
  height = 32,
  className,
  ariaLabel,
  accessibleDescription,
}: MiniChartProps) {
  const titleId = React.useId();
  const descId = React.useId();
  const normalizedVariant = variant === "bar" && values.length > 40 ? "line" : variant;
  const [min, max] = React.useMemo(() => {
    let nextMin = values[0] ?? 0;
    let nextMax = values[0] ?? 0;
    for (const value of values) {
      if (value < nextMin) nextMin = value;
      if (value > nextMax) nextMax = value;
    }
    return [nextMin, nextMax];
  }, [values]);

  if (values.length === 0) {
    return (
      <div
        className={cn("h-8 w-full rounded-sm bg-surface-muted", className)}
        aria-hidden
      />
    );
  }

  const range = max - min || 1;
  const stepX = values.length > 1 ? width / (values.length - 1) : width;

  const points = values.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return [x, y] as const;
  });

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={ariaLabel ? "img" : "presentation"}
      aria-labelledby={
        ariaLabel
          ? [titleId, accessibleDescription ? descId : undefined]
              .filter(Boolean)
              .join(" ")
          : undefined
      }
      className={cn("block w-full overflow-visible", className)}
      preserveAspectRatio="none"
    >
      {ariaLabel && <title id={titleId}>{ariaLabel}</title>}
      {ariaLabel && accessibleDescription && (
        <desc id={descId}>{accessibleDescription}</desc>
      )}
      {normalizedVariant === "area" && (
        <polygon
          points={[
            `0,${height}`,
            ...points.map(([x, y]) => `${x},${y}`),
            `${width},${height}`,
          ].join(" ")}
          className={TONE_FILL[tone]}
        />
      )}
      {normalizedVariant === "bar" ? (
        <g>
          {values.map((v, i) => {
            const w = Math.max(1, (width / values.length) - 1);
            const x = i * (width / values.length);
            const h = ((v - min) / range) * (height - 2) + 1;
            const y = height - h;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width={w}
                height={h}
                rx={0.5}
                className={TONE_BAR[tone]}
              />
            );
          })}
        </g>
      ) : (
        <polyline
          points={points.map(([x, y]) => `${x},${y}`).join(" ")}
          className={cn("fill-none", TONE_STROKE[tone])}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          // preserveAspectRatio="none" stretches the viewBox — without this
          // the stroke distorts and blurs as the chart fills its container.
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
