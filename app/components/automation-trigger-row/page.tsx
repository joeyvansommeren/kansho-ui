"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  AutomationTriggerRow,
  describeCronExpression,
  type AutomationTriggerValue,
} from "@/components/workflow/automation-trigger-row";

const SHAPES: Array<{ label: string; trigger: AutomationTriggerValue }> = [
  { label: "Every 15 minutes", trigger: { kind: "cron", expression: "*/15 * * * *" } },
  { label: "Hourly", trigger: { kind: "cron", expression: "30 * * * *" } },
  { label: "Daily", trigger: { kind: "cron", expression: "0 9 * * *" } },
  { label: "Weekly (Mon, Wed)", trigger: { kind: "cron", expression: "30 17 * * 1,3" } },
  { label: "Monthly (day 15)", trigger: { kind: "cron", expression: "0 9 15 * *" } },
  { label: "Custom cron", trigger: { kind: "cron", expression: "*/7 3 * * *" } },
  { label: "Run finished", trigger: { kind: "run_finished" } },
];

// Rows carry a stable id so keys survive removals — index keys would hand a
// removed row's state to its neighbour.
type TriggerRow = { id: number; trigger: AutomationTriggerValue };

let nextId = 2;

export default function Page() {
  const [triggers, setTriggers] = React.useState<TriggerRow[]>([
    { id: 0, trigger: { kind: "cron", expression: "0 9 * * 1-5" } },
    { id: 1, trigger: { kind: "run_failed" } },
  ]);

  const update = (id: number, next: AutomationTriggerValue) =>
    setTriggers((ts) => ts.map((t) => (t.id === id ? { ...t, trigger: next } : t)));
  const remove = (id: number) => setTriggers((ts) => ts.filter((t) => t.id !== id));
  const add = () => {
    const id = nextId++;
    setTriggers((ts) => [...ts, { id, trigger: { kind: "cron", expression: "0 9 * * *" } }]);
  };

  return (
    <PlaygroundShell
      title="Automation trigger row"
      description="One trigger on an automation: a kind select plus a friendly schedule builder (minutes / hourly / daily / weekly / monthly) over a cron expression, with a custom-cron escape hatch and a live plain-language preview. The expression is the single source of truth — the builder re-derives its controls from it on every render."
      breadcrumb={[{ label: "Automation trigger row" }]}
    >
      <Section
        title="Interactive"
        hint="edit, add, and remove triggers — state round-trips through the cron expression"
      >
        <div className="flex max-w-[560px] flex-col gap-2">
          {triggers.map(({ id, trigger }) => (
            <AutomationTriggerRow
              key={id}
              trigger={trigger}
              onChange={(next) => update(id, next)}
              onRemove={() => remove(id)}
            />
          ))}
          <div>
            <button
              type="button"
              onClick={add}
              className="inline-flex items-center gap-1.5 rounded-md border border-border-soft px-2.5 py-1.5 text-[12px] font-medium text-secondary outline-none transition-colors hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
              Add trigger
            </button>
          </div>
          <p className="text-[12px] text-tertiary">
            {triggers
              .map(({ trigger: t }) =>
                t.kind === "cron" ? describeCronExpression(t.expression) : t.kind,
              )
              .join(" · ")}
          </p>
        </div>
      </Section>

      <Section title="Shapes" hint="Static preview: these schedule shapes do not update or remove a host workflow">
        <div className="flex max-w-[560px] flex-col gap-3">
          {SHAPES.map(({ label, trigger }) => (
            <div key={label} className="flex flex-col gap-1">
              <span className="text-[11px] font-medium uppercase tracking-wide text-tertiary">
                {label}
              </span>
              <AutomationTriggerRow trigger={trigger} onChange={() => {}} onRemove={() => {}} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Disabled" hint="Static preview: the disabled row does not update or remove a host workflow">
        <div className="max-w-[560px]">
          <AutomationTriggerRow
            trigger={{ kind: "cron", expression: "0 9 * * 1-5" }}
            onChange={() => {}}
            onRemove={() => {}}
            disabled
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
