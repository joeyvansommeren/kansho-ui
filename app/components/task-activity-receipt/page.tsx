"use client";

import * as React from "react";
import {
  TaskActivityReceipt,
  type ActivityReceiptEntry,
} from "@/components/tasks/task-activity-receipt";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

/** Real timestamps so each receipt line's <Time> ticks live. */
const minsAgo = (m: number) => new Date(Date.now() - m * 60_000);

const ENTRIES: ActivityReceiptEntry[] = [
  {
    id: "1",
    change: "created",
    actor: "Orchestrator",
    actorKind: "agent",
    summary: "Opened task from the INC-218 mission plan.",
    at: minsAgo(24),
  },
  {
    id: "2",
    change: "handed-off",
    actor: "Orchestrator",
    actorKind: "agent",
    summary: "Routed to Audit writer.",
    reason: "Capability match: long-form report generation.",
    at: minsAgo(24),
  },
  {
    id: "3",
    change: "started",
    actor: "Audit writer",
    actorKind: "agent",
    summary: "Began drafting from 6 gathered sources.",
    at: minsAgo(23),
  },
  {
    id: "4",
    change: "paused",
    actor: "Audit writer",
    actorKind: "agent",
    summary: "Paused awaiting publish approval.",
    reason: "Policy: postmortems require human sign-off before publish.",
    at: minsAgo(8),
  },
  {
    id: "5",
    change: "approved",
    actor: "Avery",
    actorKind: "user",
    summary: "Approved the draft for publication.",
    at: minsAgo(1),
  },
  {
    id: "6",
    change: "completed",
    actor: "Audit writer",
    actorKind: "agent",
    summary: "Published postmortem and attached final artifacts.",
    at: minsAgo(0.1),
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Task activity receipt"
      description="A durable, append-only log of who changed a task's state and why. Each entry pairs the actor and change with an optional reason — an auditable receipt rather than an opaque status flip."
      breadcrumb={[{ label: "Task activity receipt" }]}
    >
      <Section title="Full receipt" hint="Mixed actors and changes">
        <div className="max-w-[480px]">
          <TaskActivityReceipt entries={ENTRIES} />
        </div>
      </Section>

      <Section title="Failed run" hint="Ends in failure">
        <div className="max-w-[480px]">
          <TaskActivityReceipt
            entries={[
              ...ENTRIES.slice(0, 3),
              {
                id: "f",
                change: "failed",
                actor: "Audit writer",
                actorKind: "agent",
                summary: "Aborted after the source index timed out 3 times.",
                reason: "Upstream search index unavailable.",
                at: minsAgo(17),
              },
            ]}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
