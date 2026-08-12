"use client";

import * as React from "react";
import {
  TaskLifecycleRow,
  type LifecyclePhase,
} from "@/components/tasks/task-lifecycle-row";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const PHASES: LifecyclePhase[] = [
  "created",
  "submitted",
  "working",
  "input-required",
  "blocked",
  "completed",
  "failed",
  "cancelled",
];

const PHASE_LABEL: Record<LifecyclePhase, string> = {
  created: "Created",
  submitted: "Submitted",
  working: "Working",
  "input-required": "Input required",
  blocked: "Blocked",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
};

export default function Page() {
  const [current, setCurrent] = React.useState<LifecyclePhase>("working");

  return (
    <PlaygroundShell
      title="Task lifecycle row"
      description="A horizontal stepper for the A2A-style task journey. The happy path renders as a connected spine; fork states (input required, blocked, failed, cancelled) freeze the spine at working and trail off in their own tone."
      breadcrumb={[{ label: "Task lifecycle row" }]}
    >
      <Section title="Interactive" hint="Pick a phase">
        <div className="flex flex-col gap-4 rounded-xl border border-border-soft bg-surface p-4">
          <TaskLifecycleRow current={current} />
          <div className="flex flex-wrap gap-1.5">
            {PHASES.map((phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => setCurrent(phase)}
                className={
                  current === phase
                    ? "rounded border border-accent bg-accent/10 px-2 py-1 text-[11px] font-medium text-accent"
                    : "rounded border border-border-soft bg-surface px-2 py-1 text-[11px] font-medium text-secondary hover:bg-surface-hover"
                }
              >
                {PHASE_LABEL[phase]}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section title="All phases" hint="Each phase rendered in place">
        <div className="flex flex-col gap-3">
          {PHASES.map((phase) => (
            <div
              key={phase}
              className="flex flex-col gap-2 rounded-xl border border-border-soft bg-surface p-3"
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-tertiary">
                {PHASE_LABEL[phase]}
              </span>
              <TaskLifecycleRow current={phase} />
            </div>
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
