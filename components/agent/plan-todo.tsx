import * as React from "react";
import { cn } from "@/lib/utils";
import { StatusGlyph, type GlyphStatus } from "@/components/agent/status-glyph";

export type PlanStepStatus = "pending" | "running" | "done" | "skipped";

/** Checklist status → the shared reasoning-glyph vocabulary. */
const PLAN_GLYPH: Record<PlanStepStatus, GlyphStatus> = {
  pending: "pending",
  running: "running",
  done: "success",
  skipped: "skipped",
};

export interface PlanStep {
  id: string;
  label: string;
  status: PlanStepStatus;
  detail?: string;
  children?: PlanStep[];
}

export interface PlanTodoProps {
  steps: PlanStep[];
  title?: string;
  onToggle?: (id: string, nextStatus: PlanStepStatus) => void;
  className?: string;
}

function Row({
  step,
  depth,
  onToggle,
}: {
  step: PlanStep;
  depth: number;
  onToggle?: (id: string, nextStatus: PlanStepStatus) => void;
}) {
  const isInteractive = Boolean(onToggle) && step.status !== "running";
  const nextStatus: PlanStepStatus =
    step.status === "done" ? "pending" : "done";
  return (
    <div>
      <div
        className="flex items-start gap-2.5 py-1.5"
        // Dynamic indentation depends on runtime tree depth, so inline style
        // is the most explicit and least fragile option here.
        style={{ paddingLeft: depth * 18 }}
      >
        {isInteractive ? (
          <button
            type="button"
            aria-label={`Mark "${step.label}" as ${nextStatus}`}
            onClick={() => onToggle?.(step.id, nextStatus)}
            // before: pseudo-area widens the 14px visual to a ~30px target —
            // the most the row pitch allows without overlapping the next row.
            className="relative mt-0.5 inline-grid h-3.5 w-3.5 shrink-0 place-items-center rounded-sm outline-none transition-colors before:absolute before:-inset-2 before:content-[''] hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            {/* Button carries the accessible name; the glyph stays decorative. */}
            <StatusGlyph status={PLAN_GLYPH[step.status]} size="sm" />
          </button>
        ) : (
          <span className="mt-0.5">
            <StatusGlyph
              status={PLAN_GLYPH[step.status]}
              size="sm"
              label={`${step.label}: ${step.status}`}
            />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div
            className={cn(
              // line-through stays in the markup with a transparent decoration
              // so completing a step fades the strike in rather than popping it.
              "text-pretty text-[13px] leading-[18px] line-through decoration-transparent transition-[color,text-decoration-color] duration-200 ease-swap",
              step.status === "done"
                ? "text-secondary decoration-tertiary/40"
                : step.status === "skipped"
                  ? "text-tertiary decoration-tertiary/40"
                  : "text-primary",
            )}
          >
            {step.label}
          </div>
          {step.detail && (
            <div className="text-pretty text-[11px] leading-4 text-tertiary">
              {step.detail}
            </div>
          )}
        </div>
      </div>
      {step.children?.map((child) => (
        <Row key={child.id} step={child} depth={depth + 1} onToggle={onToggle} />
      ))}
    </div>
  );
}

export function PlanTodo({ steps, title, onToggle, className }: PlanTodoProps) {
  const total = steps.length;
  const done = steps.filter((s) => s.status === "done").length;
  return (
    <div
      className={cn(
        "rounded-lg border border-border-soft bg-surface p-3",
        className,
      )}
    >
      {title && (
        <div className="mb-2 flex items-center justify-between">
          <div className="text-balance text-[12px] font-medium text-primary">{title}</div>
          <div className="text-[11px] text-tertiary tabular-nums">
            {done}/{total}
          </div>
        </div>
      )}
      <div className="-my-1.5">
        {steps.map((s) => (
          <Row key={s.id} step={s} depth={0} onToggle={onToggle} />
        ))}
      </div>
    </div>
  );
}
