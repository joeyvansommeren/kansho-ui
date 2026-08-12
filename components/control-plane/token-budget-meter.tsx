import * as React from "react";
import { cn } from "@/lib/utils";
import { ProgressMeter } from "@/components/agent/progress-meter";
import { formatCompactNumber } from "@/lib/format-number";

export interface TokenBudgetSegment {
  id: string;
  /** Short label — e.g. "plan", "tools", "memory". */
  label: string;
  tokens: number;
  cost?: number;
  tone?: "neutral" | "accent" | "warning" | "danger" | "success";
}

export interface TokenBudgetMeterProps {
  /** Spent tokens across all segments. */
  used: number;
  /** Hard cap for this run, mission, or window. */
  max: number;
  /** Optional dollar cost spent so far. */
  cost?: number;
  /** Optional dollar cost cap. */
  costMax?: number;
  /** Segments stack horizontally so the operator sees where the spend went. */
  segments?: TokenBudgetSegment[];
  /** "run", "mission", "agent", "window" — what the budget covers. */
  scope?: string;
  /** Optional ETA hint — e.g. "will hit cap in 6m". */
  forecast?: string;
  className?: string;
}

const SEGMENT_TONE = {
  neutral: "bg-surface-muted",
  accent: "bg-accent",
  warning: "bg-warning-bar",
  danger: "bg-danger-strong",
  success: "bg-success-strong",
} as const;

export function TokenBudgetMeter({
  used,
  max,
  cost,
  costMax,
  segments,
  scope,
  forecast,
  className,
}: TokenBudgetMeterProps) {
  const totalSegments = segments?.reduce((sum, s) => sum + s.tokens, 0) ?? 0;
  return (
    <section
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border-soft bg-surface p-3",
        className,
      )}
    >
      <header className="flex flex-wrap items-baseline gap-2">
        <h3 className="text-balance text-[12px] font-semibold uppercase tracking-[0.06em] text-tertiary">
          Token budget
        </h3>
        {scope && <span className="text-[11px] text-tertiary">· {scope}</span>}
        {forecast && (
          <span className="ml-auto text-[11px] tabular-nums text-warning-fg">{forecast}</span>
        )}
      </header>

      <ProgressMeter
        label="Tokens"
        value={used}
        max={max}
        fallbackTone="neutral"
        thresholds={{ warning: 0.75, danger: 0.92 }}
      />

      {typeof cost === "number" && typeof costMax === "number" && (
        <ProgressMeter
          label="Cost"
          value={cost}
          max={costMax}
          unit="USD"
          fallbackTone="neutral"
          thresholds={{ warning: 0.75, danger: 0.92 }}
          format={(n) => `$${n.toFixed(2)}`}
        />
      )}

      {segments && segments.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.06em] text-tertiary">
            <span>Breakdown</span>
            <span className="tabular-nums">{formatCompactNumber(totalSegments)} segmented</span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            {segments.map((s) => {
              const pct = (s.tokens / Math.max(1, max)) * 100;
              return (
                <span
                  key={s.id}
                  aria-hidden="true"
                  className={cn(
                    "h-full transition-[width] duration-200 ease-out",
                    SEGMENT_TONE[s.tone ?? "accent"],
                  )}
                  style={{ width: `${pct}%` }}
                />
              );
            })}
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-secondary sm:grid-cols-3">
            {segments.map((s) => (
              <li key={s.id} className="flex items-center gap-1.5">
                <span className={cn("h-1.5 w-1.5 rounded-full", SEGMENT_TONE[s.tone ?? "accent"])} />
                <span className="truncate">{s.label}</span>
                <span className="ml-auto tabular-nums text-tertiary">
                  {formatCompactNumber(s.tokens)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
