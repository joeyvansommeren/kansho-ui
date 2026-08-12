"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// StepIndicator — a compact horizontal progress indicator for short guided
// flows (setup assistants, wizards): numbered dots joined by connectors, each
// with a label. Steps before `current` render as done (check), the current
// step is ringed and carries aria-current="step", later steps are muted.
//
// Presentation only: the host owns the flow state and navigation — this never
// handles clicks. Keep flows short (≤ 6 steps) per the interaction-structure
// discipline; the component renders what it's given.
// ─────────────────────────────────────────────────────────────────────────────

export interface StepIndicatorStep {
  id: string;
  label: string;
}

export interface StepIndicatorProps {
  steps: StepIndicatorStep[];
  /** The id of the current step. Steps before it are done, after it upcoming. */
  current: string;
  className?: string;
  "aria-label"?: string;
}

export function StepIndicator({
  steps,
  current,
  className,
  "aria-label": ariaLabel = "Progress",
}: StepIndicatorProps) {
  const currentIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === current),
  );

  return (
    <ol aria-label={ariaLabel} className={cn("flex items-center gap-2", className)}>
      {steps.map((step, index) => {
        const state = index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
        return (
          <React.Fragment key={step.id}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "h-px min-w-4 flex-1 transition-colors",
                  index <= currentIndex ? "bg-accent-soft" : "bg-border-soft",
                )}
              />
            )}
            <li
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
              className="flex shrink-0 items-center gap-1.5"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-full text-[11px] font-medium tabular-nums transition-colors",
                  state === "done" && "bg-accent text-inverse",
                  state === "current" && "border-2 border-accent bg-surface text-accent",
                  state === "upcoming" && "border border-border-default bg-surface text-tertiary",
                )}
              >
                {state === "done" ? <Check className="h-3 w-3" strokeWidth={2.5} /> : index + 1}
              </span>
              <span
                className={cn(
                  "text-[12px] transition-colors",
                  state === "current" ? "font-medium text-primary" : "text-tertiary",
                )}
              >
                {step.label}
              </span>
            </li>
          </React.Fragment>
        );
      })}
    </ol>
  );
}
