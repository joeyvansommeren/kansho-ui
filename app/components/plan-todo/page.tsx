"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  PlanTodo,
  type PlanStep,
  type PlanStepStatus,
} from "@/components/agent/plan-todo";

const STEPS: PlanStep[] = [
  {
    id: "1",
    label: "Identify overdue invoices",
    status: "done",
    detail: "filtered by status=open and due_date<today",
  },
  {
    id: "2",
    label: "Group results by customer",
    status: "done",
  },
  {
    id: "3",
    label: "Draft per-customer nudge message",
    status: "running",
    children: [
      { id: "3a", label: "Pull last invoice number per customer", status: "done" },
      { id: "3b", label: "Generate one-line nudge", status: "running" },
      { id: "3c", label: "Attach signed download link", status: "pending" },
    ],
  },
  {
    id: "4",
    label: "Request human approval before sending",
    status: "pending",
  },
  {
    id: "5",
    label: "Send messages via email.send tool",
    status: "pending",
  },
  {
    id: "6",
    label: "Log outcome to audit trail",
    status: "skipped",
    detail: "user disabled outbound logging for this run",
  },
];

function updateStep(
  items: PlanStep[],
  id: string,
  status: PlanStepStatus,
): PlanStep[] {
  return items.map((step) => ({
    ...step,
    status: step.id === id ? status : step.status,
    children: step.children
      ? updateStep(step.children, id, status)
      : undefined,
  }));
}

export default function PlanTodoPage() {
  const [steps, setSteps] = React.useState(STEPS);

  return (
    <PlaygroundShell
      title="Plan / todo block"
      description="A nested checklist that shows what the agent intends to do, what it's doing now, and what's left."
      breadcrumb={[{ label: "Plan / todo" }]}
    >
      <Section title="Active plan">
        <PlanTodo
          title="Stripe overdue nudge"
          steps={steps}
          onToggle={(id, status) => setSteps((current) => updateStep(current, id, status))}
        />
      </Section>

      <Section title="Compact, no header">
        <PlanTodo steps={STEPS.slice(0, 3)} />
      </Section>
    </PlaygroundShell>
  );
}
