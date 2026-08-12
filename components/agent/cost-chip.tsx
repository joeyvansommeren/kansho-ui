import * as React from "react";
import { Coins, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCompactNumber } from "@/lib/format-number";

export interface CostChipProps {
  tokens?: number;
  cost?: number; // USD
  variant?: "muted" | "accent" | "warning";
  className?: string;
}

const TONE = {
  muted: "bg-surface-muted text-secondary",
  accent: "bg-accent-soft text-accent-strong",
  warning: "bg-warning-bg text-warning-fg",
};

export function CostChip({
  tokens,
  cost,
  variant = "muted",
  className,
}: CostChipProps) {
  const parts: React.ReactNode[] = [];
  if (typeof tokens === "number") {
    parts.push(
      <span key="t" className="inline-flex items-center gap-1 tabular-nums">
        <Hash className="h-2.5 w-2.5" strokeWidth={2.4} />
        {formatCompactNumber(tokens)}
      </span>,
    );
  }
  if (typeof cost === "number") {
    parts.push(
      <span key="c" className="inline-flex items-center gap-1 tabular-nums">
        <Coins className="h-2.5 w-2.5" strokeWidth={2.4} />${cost.toFixed(2)}
      </span>,
    );
  }

  return (
    <span
      // align-middle + whitespace-nowrap per §12: an inline chip centres on
      // the text line and wraps as a single unit inside running prose.
      className={cn(
        "inline-flex items-center gap-2 whitespace-nowrap rounded-full px-2 py-0.5 align-middle text-[10px] font-medium",
        TONE[variant],
        className,
      )}
    >
      {parts}
    </span>
  );
}
