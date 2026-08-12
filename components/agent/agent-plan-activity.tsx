"use client";

import * as React from "react";
import {
  ChevronDown,
  FileText,
  RotateCcw,
  SquarePen,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { StatusGlyph } from "@/components/agent/status-glyph";
import { formatDurationShort } from "@/lib/format-duration";
import {
  SoftwareConnectCard,
  type SoftwareConnectCardProps,
} from "@/components/agent/software-connect-card";
import type { StatusType } from "@/components/agent/status-types";

export interface PlanActivityStep {
  id: string;
  /** The leading verb / description, e.g. "Read" or "Update matrix with Gemini 2.5". */
  label: string;
  status: StatusType;
  /** A file path / channel rendered inline after the label in mono, e.g. "/docs/model-coverage". */
  path?: string;
  durationMs?: number;
  /** Sub-line below the label, e.g. "1,420 words · 6 sections". */
  meta?: string;
  /** Inline action, e.g. "Edit page" / "Post to Slack". Rendered as a button when onClick is set. */
  action?: { label: string; onClick?: () => void };
}

export interface PlanConnection extends SoftwareConnectCardProps {
  id: string;
}

/** Section (a) — the plan-update note. Usable on its own. */
export interface PlanUpdateNoteProps {
  /** The assistant lead-in, e.g. "Done, I updated the title from Best to Top." */
  lead: string;
  /** The change summary, e.g. 'Changed "Best" to "Top"'. */
  change: string;
  onRevert?: () => void;
  defaultHidden?: boolean;
  className?: string;
}

/** Section (b) — the plan header. Usable on its own. */
export interface PlanHeaderProps {
  planTitle: string;
  triggered?: boolean;
  onViewPlan?: () => void;
  className?: string;
}

/** Section (c) — the running step + expandable activity log. Usable on its own. */
export interface PlanRunningStepProps {
  currentStep: string;
  stepIndex: number;
  stepTotal: number;
  elapsedMs?: number;
  activity: PlanActivityStep[];
  defaultActivityOpen?: boolean;
  className?: string;
}

export interface AgentPlanActivityProps {
  /** Section (a) — the plan-update note. Omit to hide. */
  update?: Omit<PlanUpdateNoteProps, "className">;
  /** Section (b) — plan header. */
  planTitle: string;
  triggered?: boolean;
  onViewPlan?: () => void;
  /** Section (c) — running step + activity. */
  currentStep: string;
  stepIndex: number;
  stepTotal: number;
  elapsedMs?: number;
  activity: PlanActivityStep[];
  defaultActivityOpen?: boolean;
  /** Section (d) — inline connection cards (reuses SoftwareConnectCard). */
  connections?: PlanConnection[];
  className?: string;
}

/**
 * An agent-plan surface embedded in a chat thread: a plan-update note, a plan
 * header, the running step with an expandable activity checklist, and any inline
 * connection approvals — threaded into one artifact. Consistent with the kit's
 * ThinkingProcess / step-status vocabulary.
 */
export function AgentPlanActivity({
  update,
  planTitle,
  triggered = false,
  onViewPlan,
  currentStep,
  stepIndex,
  stepTotal,
  elapsedMs,
  activity,
  defaultActivityOpen = true,
  connections,
  className,
}: AgentPlanActivityProps) {
  // Each section is its own component; the composer threads them with a
  // connecting line so the whole thing reads as one plan timeline. Sections
  // carry their own key — the line-up shifts (optional note, variable
  // connections), so a positional key would remap state across renders.
  const sections: { key: string; node: React.ReactNode }[] = [];
  if (update) sections.push({ key: "update", node: <PlanUpdateNote {...update} /> });
  sections.push({
    key: "header",
    node: (
      <PlanHeader
        planTitle={planTitle}
        triggered={triggered}
        onViewPlan={onViewPlan}
      />
    ),
  });
  sections.push({
    key: "running",
    node: (
      <PlanRunningStep
        currentStep={currentStep}
        stepIndex={stepIndex}
        stepTotal={stepTotal}
        elapsedMs={elapsedMs}
        activity={activity}
        defaultActivityOpen={defaultActivityOpen}
      />
    ),
  });
  connections?.forEach(({ id, ...props }) =>
    sections.push({ key: `conn-${id}`, node: <SoftwareConnectCard {...props} /> }),
  );

  return (
    <div className={cn("flex flex-col", className)}>
      {sections.map((section, index) => (
        <React.Fragment key={section.key}>
          {index > 0 && <PlanConnector />}
          {section.node}
        </React.Fragment>
      ))}
    </div>
  );
}

/** A short vertical line that threads consecutive plan sections together. */
function PlanConnector() {
  return (
    <span aria-hidden="true" className="ml-5 block h-4 w-px bg-border-default" />
  );
}

/** Section (b) — doc icon + plan title + "View plan", with an Agent Triggered chip. */
export function PlanHeader({
  planTitle,
  triggered = false,
  onViewPlan,
  className,
}: PlanHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="rounded-lg border border-border-soft bg-surface p-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-border-soft bg-surface text-tertiary"
          >
            <FileText className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-primary">
            {planTitle}
          </span>
          {onViewPlan && (
            <Button variant="secondary" size="sm" onClick={onViewPlan}>
              View plan
            </Button>
          )}
        </div>
      </div>

      {triggered && (
        <Tag tone="neutral" className="w-fit">
          <Zap className="h-3 w-3" strokeWidth={2.2} />
          Agent Triggered
        </Tag>
      )}
    </div>
  );
}

/** Section (a) — plan-update note with a Hide/Show toggle and a revert affordance. */
export function PlanUpdateNote({
  lead,
  change,
  onRevert,
  defaultHidden = false,
  className,
}: PlanUpdateNoteProps) {
  const [hidden, setHidden] = React.useState(defaultHidden);

  return (
    <div className={className}>
      <p className="text-[12px] text-tertiary">Updated Agent Plan</p>
      <p className="mt-1 text-pretty text-[13px] text-secondary">{lead}</p>

      {hidden ? (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2"
          onClick={() => setHidden(false)}
        >
          Show updates
        </Button>
      ) : (
        <div className="mt-2 rounded-lg border border-border-soft bg-surface p-3">
          <div className="flex items-center gap-2 text-[12px] text-tertiary">
            <SquarePen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span className="min-w-0 truncate">{change}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setHidden(true)}>
              Hide updates
            </Button>
            {onRevert && (
              <button
                type="button"
                onClick={onRevert}
                aria-label="Revert change"
                // press-feedback: a true icon push-button (§16 exception).
                // The pseudo-area lifts the 28px visual to ~40px; it stops
                // 2px short of the neighbouring button's edge.
                className="relative grid h-7 w-7 place-items-center rounded-md text-tertiary outline-none press-feedback before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function PlanRunningStep({
  currentStep,
  stepIndex,
  stepTotal,
  elapsedMs,
  activity,
  defaultActivityOpen = true,
  className,
}: PlanRunningStepProps) {
  const [open, setOpen] = React.useState(defaultActivityOpen);
  const contentId = React.useId();

  return (
    <div
      className={cn(
        "rounded-lg border border-border-soft bg-surface",
        className,
      )}
    >
      <div className="flex items-center gap-3 p-3">
        <StatusGlyph status="running" size="md" label="Running" />
        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-primary">
          {currentStep}
        </span>
        <span className="shrink-0 text-[12px] tabular-nums text-tertiary">
          Steps {stepIndex} of {stepTotal}
        </span>
        {elapsedMs !== undefined && (
          <span className="shrink-0 text-[12px] tabular-nums text-tertiary">
            {formatDurationShort(elapsedMs)}
          </span>
        )}
      </div>

      <div className="border-t border-border-soft px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={contentId}
          className="flex items-center gap-1 rounded-sm text-[12px] text-tertiary outline-none transition-colors hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          Activity
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-200 ease-in-out-strong",
              open && "rotate-180",
            )}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </button>

        {open && (
          // Enter-only rise: the list unmounts on collapse, so absence
          // assertions stay valid and no exit choreography is needed.
          <div
            id={contentId}
            className="mt-2 flex animate-enter-up flex-col gap-2 pb-1"
          >
            {activity.map((step) => (
              <ActivityRow key={step.id} step={step} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityRow({ step }: { step: PlanActivityStep }) {
  const muted = step.status === "pending" || step.status === "skipped";
  const duration =
    step.durationMs === undefined ? null : formatDurationShort(step.durationMs);

  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5">
        <StatusGlyph status={step.status} size="lg" label={`${step.label}: ${step.status}`} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {/* label + path + action cluster; only the path truncates so the
              action stays inline-left and the duration sits far right. */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <span
              className={cn(
                "shrink-0 text-[12px] font-medium",
                muted ? "text-tertiary" : "text-primary",
              )}
            >
              {step.label}
            </span>
            {step.path && (
              <span className="min-w-0 truncate font-mono text-[11px] text-tertiary">
                {step.path}
              </span>
            )}
            {step.action &&
              (step.action.onClick ? (
                <button
                  type="button"
                  onClick={step.action.onClick}
                  className="shrink-0 rounded-sm text-[11px] font-medium text-secondary outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  {step.action.label}
                </button>
              ) : (
                <span className="shrink-0 text-[11px] font-medium text-tertiary">
                  {step.action.label}
                </span>
              ))}
          </div>
          {duration && (
            <span className="shrink-0 text-[11px] tabular-nums text-tertiary">
              {duration}
            </span>
          )}
        </div>
        {step.meta && (
          <p className="mt-0.5 text-[11px] leading-4 text-tertiary">{step.meta}</p>
        )}
      </div>
    </div>
  );
}
