import * as React from "react";
import { cn } from "@/lib/utils";
import { StatusDot } from "@/components/agent/status-dot";
import { STATUS_LABEL } from "@/components/agent/status-meta";
import type { StatusType } from "@/components/agent/status-types";

export interface StatusLegendEntry {
  status: StatusType;
  /** Override the default label from `status-meta`. */
  label?: string;
  /** Live count for this status, e.g. how many agents are running. */
  count?: number;
}

export interface StatusLegendProps {
  entries: StatusLegendEntry[];
  /**
   * `inline` for a compact row of dot+label+count; `pills` for tappable count
   * pills that double as filters when `onSelect` is provided.
   */
  variant?: "inline" | "pills";
  /** Currently active filter, or null for "all". Only used by `pills`. */
  active?: StatusType | null;
  onSelect?: (status: StatusType | null) => void;
  className?: string;
}

/**
 * The key to a monitoring view: which colour means what, and how many agents
 * are in each state right now. In `pills` mode each entry filters the grid.
 */
export function StatusLegend({
  entries,
  variant = "inline",
  active = null,
  onSelect,
  className,
}: StatusLegendProps) {
  if (variant === "pills") {
    return (
      <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            aria-pressed={active === null}
            className={cn(
              "rounded-full border pl-2.5 pr-2 py-1 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
              active === null
                ? "border-accent bg-accent-soft text-accent-strong"
                : "border-border-soft bg-surface text-secondary hover:bg-surface-hover",
            )}
          >
            All
          </button>
        )}
        {entries.map((entry) => {
          const selected = active === entry.status;
          const content = (
            <>
              <StatusDot status={entry.status} pulse={false} size="h-1.5 w-1.5" />
              {entry.label ?? STATUS_LABEL[entry.status]}
              {typeof entry.count === "number" && (
                <span className="tabular-nums text-tertiary">{entry.count}</span>
              )}
            </>
          );
          const pillClassName = cn(
            "inline-flex items-center gap-1.5 rounded-full border pl-2.5 pr-2 py-1 text-[11px] font-medium",
            selected
              ? "border-accent bg-accent-soft text-primary"
              : "border-border-soft bg-surface text-secondary",
          );
          return onSelect ? (
            <button
              key={entry.status}
              type="button"
              onClick={() => onSelect(selected ? null : entry.status)}
              aria-pressed={selected}
              className={cn(
                pillClassName,
                "transition-colors duration-150 outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
              )}
            >
              {content}
            </button>
          ) : (
            <span key={entry.status} className={pillClassName}>
              {content}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-secondary",
        className,
      )}
    >
      {entries.map((entry) => (
        <span key={entry.status} className="inline-flex items-center gap-1.5">
          <StatusDot status={entry.status} pulse={false} size="h-1.5 w-1.5" />
          <span>{entry.label ?? STATUS_LABEL[entry.status]}</span>
          {typeof entry.count === "number" && (
            <span className="tabular-nums font-medium text-primary">
              {entry.count}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
