import * as React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { formatCompactNumber } from "@/lib/format-number";
import { InteractiveContainer } from "@/components/ui/interactive-container";

export interface CostAttributionEntry {
  id: string;
  /** Subject of attribution — agent, mission, tool, customer, project. */
  label: string;
  /** Short context line below the label — e.g. "claude-opus-4-7 · 3 runs". */
  detail?: string;
  /** Optional initials for the avatar. */
  initials?: string;
  /** Bucket for the subject. */
  kind?: "agent" | "mission" | "tool" | "customer" | "project";
  tokens: number;
  cost: number;
  /** Share of total spend, 0..1. */
  share: number;
  /** Period-over-period delta in cost, e.g. +0.12 for +12%. */
  delta?: number;
}

export interface CostAttributionRowProps {
  entry: CostAttributionEntry;
  /** Overall total used to render the bar background. */
  total?: number;
  onClick?: () => void;
  className?: string;
}

// Tinted fills bind alpha-encoded tokens (accent-soft/badge-soft/success-soft)
// per the 2026-06-02 decision — never opaque-token + opacity utility.
const KIND_TONE = {
  agent: "bg-accent-soft text-accent-strong",
  mission: "bg-badge-soft text-accent-strong",
  tool: "bg-warning-bg text-warning-fg",
  customer: "bg-success-soft text-success-strong",
  project: "bg-surface-muted text-secondary",
} as const;

export function CostAttributionRow({
  entry,
  total,
  onClick,
  className,
}: CostAttributionRowProps) {
  const pct = Math.round(entry.share * 100);
  const deltaSign = entry.delta && entry.delta > 0 ? 1 : entry.delta && entry.delta < 0 ? -1 : 0;
  const DeltaIcon = deltaSign >= 0 ? TrendingUp : TrendingDown;

  return (
    <InteractiveContainer
      onClick={onClick}
      className={cn(
        // @container on the row so its cells reflow against the row's own
        // width — cost rows stack in narrow side panels without any consumer
        // cooperation. The grid lives on the inner wrapper (a container can't
        // query its own size).
        "@container block w-full border-b border-border-soft px-3 py-2 text-left text-[12px] transition-colors duration-150 last:border-b-0",
        onClick && "hover:bg-surface-hover",
        className,
      )}
    >
      <span
        className={cn(
          // Wide (default): dot | label/detail | tokens+bar | cost | delta,
          // pixel-identical to before. Narrow (< 30rem): the share bar and
          // delta fold under the name (Vitaly 221), cost stays on the top line.
          "grid grid-cols-[12px_1fr_120px_90px_90px] items-center gap-3",
          "[grid-template-areas:'dot_main_bar_cost_delta']",
          "@max-[30rem]:grid-cols-[12px_minmax(0,1fr)_auto] @max-[30rem]:gap-y-1.5 @max-[30rem]:[grid-template-areas:'dot_main_cost''dot_bar_delta']",
        )}
      >
      {/* Agent/tool/system kinds get a dot; human (customer) gets nothing */}
      {entry.kind !== "customer" ? (
        <AgentDot
          tone={entry.kind === "agent" ? "blue" : "neutral"}
          size="sm"
          className="justify-self-center [grid-area:dot]"
        />
      ) : (
        <span className="[grid-area:dot]" />
      )}
      <span className="min-w-0 [grid-area:main]">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-[12px] font-medium text-primary">{entry.label}</span>
          {entry.kind && (
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.08em]",
                KIND_TONE[entry.kind],
              )}
            >
              {entry.kind}
            </span>
          )}
        </span>
        {entry.detail && (
          <span className="mt-0.5 block truncate text-pretty text-[11px] text-tertiary">
            {entry.detail}
          </span>
        )}
      </span>
      <span className="flex flex-col items-end gap-1 [grid-area:bar] @max-[30rem]:items-start">
        <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-secondary">
          {formatCompactNumber(entry.tokens)}
        </span>
        <span className="relative h-1 w-24 overflow-hidden rounded-full bg-surface-muted">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-accent transition-[width] duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </span>
      </span>
      <span className="text-right tabular-nums [grid-area:cost]">
        <span className="block text-[13px] font-medium text-primary">${entry.cost.toFixed(2)}</span>
        <span className="block text-[10px] text-tertiary">{pct}% of {total ? `$${total.toFixed(2)}` : "total"}</span>
      </span>
      <span className="flex justify-end [grid-area:delta]">
        {typeof entry.delta === "number" ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
              deltaSign > 0
                ? "bg-danger-soft text-danger-strong"
                : deltaSign < 0
                  ? "bg-success-soft text-success-strong"
                  : "bg-surface-muted text-tertiary",
            )}
          >
            <DeltaIcon className="h-2.5 w-2.5" strokeWidth={2.4} />
            {deltaSign > 0 ? "+" : ""}
            {Math.round(entry.delta * 100)}%
          </span>
        ) : (
          <span aria-label="No change data" className="text-[11px] text-secondary">—</span>
        )}
      </span>
      </span>
    </InteractiveContainer>
  );
}
