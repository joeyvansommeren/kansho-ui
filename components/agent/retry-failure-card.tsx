"use client";

import * as React from "react";
import { AlertTriangle, ChevronRight, RotateCcw, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface RetryFailureCardProps {
  title: string;
  cause: string;
  attempt?: number;
  maxAttempts?: number;
  trace?: string;
  onRetry?: () => void;
  onEscalate?: () => void;
  className?: string;
}

// press-feedback restates the full transition set: the Button base's
// `transition-colors` sorts later in the compiled CSS and would otherwise
// clobber the transition-property (dropping `transform`, so the press would
// snap). Tailwind's `ease-out` is the same curve as --kit-ease-out.
const PRESS_BUTTON =
  "press-feedback transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out";

export function RetryFailureCard({
  title,
  cause,
  attempt,
  maxAttempts,
  trace,
  onRetry,
  onEscalate,
  className,
}: RetryFailureCardProps) {
  // The stack trace is noise until asked for — it collapses behind a
  // disclosure. Content stays mounted so both directions animate.
  const [traceOpen, setTraceOpen] = React.useState(false);
  const traceId = React.useId();

  return (
    <div
      className={cn(
        // Lighter warm wash: the red-100 ramp step is easier on the eyes than
        // the heavier tomato alpha tint. The red border + icon still carry the tone.
        "rounded-lg border border-danger-strong/30 bg-red-100 p-4",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-danger-soft text-danger-strong">
          <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-balance text-[13px] font-semibold text-primary">{title}</h3>
            {typeof attempt === "number" && typeof maxAttempts === "number" && (
              <span className="text-[11px] text-tertiary tabular-nums">
                attempt {attempt}/{maxAttempts}
              </span>
            )}
          </div>
          <p className="mt-1 text-pretty text-[12px] leading-[18px] text-secondary">
            {cause}
          </p>
        </div>
      </div>

      {trace && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setTraceOpen((open) => !open)}
            aria-expanded={traceOpen}
            aria-controls={traceId}
            className="inline-flex items-center gap-1 rounded-sm text-[12px] text-tertiary outline-none transition-colors hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <ChevronRight
              aria-hidden="true"
              strokeWidth={1.8}
              className={cn(
                "h-3.5 w-3.5 shrink-0 text-icon-muted transition-transform duration-200 ease-in-out-strong",
                traceOpen && "rotate-90",
              )}
            />
            Stack trace
          </button>
          {/* grid-rows 0fr↔1fr height reveal — 200ms, same curve as the chevron. */}
          <div
            id={traceId}
            inert={!traceOpen}
            className={cn(
              "grid transition-[grid-template-rows] duration-200 ease-in-out-strong motion-reduce:transition-none",
              traceOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            )}
          >
            <div className="overflow-hidden">
              <pre className="mt-2 max-h-32 overflow-auto rounded-md bg-surface px-2.5 py-2 font-mono text-[11px] leading-[16px] text-secondary">
                {trace}
              </pre>
            </div>
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        {onRetry && (
          <Button size="sm" className={PRESS_BUTTON} onClick={onRetry}>
            <RotateCcw className="h-3.5 w-3.5" />
            Retry
          </Button>
        )}
        {onEscalate && (
          <Button
            size="sm"
            variant="secondary"
            className={PRESS_BUTTON}
            onClick={onEscalate}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Escalate to human
          </Button>
        )}
      </div>
    </div>
  );
}
