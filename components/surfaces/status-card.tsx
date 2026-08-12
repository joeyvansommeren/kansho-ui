import * as React from "react";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { metricLabelClass, metricValueClass } from "./metric-card-tokens";

export type StatusTone = "neutral" | "live" | "warning" | "danger" | "success";
type StatusCardVariant = "surface" | "muted" | "outline";

export interface StatusCardProps {
  label: string;
  value: string;
  detail?: string;
  tone?: StatusTone;
  icon?: LucideIcon;
  trailing?: React.ReactNode;
  variant?: StatusCardVariant;
  className?: string;
}

const TONE_DOT: Record<StatusTone, string> = {
  neutral: "bg-border-strong",
  live: "bg-success-strong animate-pulse",
  warning: "bg-warning-fg",
  danger: "bg-danger-strong",
  success: "bg-success-strong",
};

/**
 * Faint tone-tinted wash for warning and danger states. Rendered as a
 * `before:` underlay (below content, above the variant background) so the
 * low-alpha tint layers on the opaque surface instead of replacing it —
 * the card keeps its solid fill and shadow ring in both modes.
 */
const TONE_TINT: Partial<Record<StatusTone, string>> = {
  warning: "before:bg-warning-bg",
  danger: "before:bg-danger-bg",
};

export function StatusCard({
  label,
  value,
  detail,
  tone = "neutral",
  icon: Icon,
  trailing,
  variant = "surface",
  className,
}: StatusCardProps) {
  const tint = TONE_TINT[tone];

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl p-4",
        variant === "surface" && "bg-surface shadow-card",
        variant === "muted" && "bg-surface-muted",
        variant === "outline" && "border border-border-soft",
        tint &&
          "relative isolate before:pointer-events-none before:absolute before:inset-0 before:-z-10",
        tint,
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className={cn("flex items-center gap-1.5 text-[11px]", metricLabelClass)}>
            {/* Half-pixel drop centres the dot on the label's x-height,
                not the taller line box — optical, not geometric. */}
            <span
              aria-hidden
              className={cn(
                "h-1.5 w-1.5 shrink-0 translate-y-[0.5px] rounded-full",
                TONE_DOT[tone],
              )}
            />
            {label}
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className={cn(metricValueClass, "text-[18px] tracking-[-0.2px]")}>
              {value}
            </span>
            {Icon && <Icon className="h-3.5 w-3.5 text-icon-muted" strokeWidth={1.8} />}
          </div>
          {detail && (
            <p className="mt-1 text-pretty text-[12px] leading-4 text-secondary">{detail}</p>
          )}
        </div>
        {trailing && <div className="shrink-0">{trailing}</div>}
      </div>
    </div>
  );
}
