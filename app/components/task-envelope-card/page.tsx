"use client";

import * as React from "react";
import {
  TaskEnvelopeCard,
  type TaskEnvelopeCardProps,
} from "@/components/tasks/task-envelope-card";
import type { TaskState } from "@/components/tasks/task-types";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const BASE: TaskEnvelopeCardProps = {
  taskId: "task-2f9c",
  contextId: "ctx-mission-218",
  owner: { name: "Audit writer", role: "writer" },
  state: "in-progress",
  input: "Draft the INC-218 postmortem from the gathered sources and prior incidents.",
  artifacts: [
    { id: "a1", label: "postmortem-draft.md" },
    { id: "a2", label: "timeline.json" },
  ],
  metadata: [
    { label: "Priority", value: "High" },
    { label: "Deadline", value: "2h" },
    { label: "Retries", value: "0" },
  ],
};

const STATES: TaskState[] = [
  "new",
  "accepted",
  "in-progress",
  "awaiting-input",
  "waiting-dependency",
  "polling",
  "reconnecting",
  "complete",
  "failed",
  "cancelled",
];

export default function Page() {
  const [selected, setSelected] = React.useState("task-2f9c");

  return (
    <PlaygroundShell
      title="Task envelope card"
      description="The task as a unit of work — the routing header (ids, owner, lifecycle state) paired with the payload (input message, artifacts, metadata). One envelope, the whole task at a glance."
      breadcrumb={[{ label: "Task envelope card" }]}
    >
      <Section title="Default" hint="Click to select">
        <div className="max-w-[440px]">
          <TaskEnvelopeCard
            {...BASE}
            selected={selected === BASE.taskId}
            onClick={() =>
              setSelected(selected === BASE.taskId ? "" : BASE.taskId)
            }
          />
        </div>
      </Section>

      <Section title="Lifecycle states" hint="The same envelope across every state">
        <div className="grid gap-3 sm:grid-cols-2">
          {STATES.map((state) => (
            <TaskEnvelopeCard
              key={state}
              {...BASE}
              taskId={`task-${state}`}
              state={state}
            />
          ))}
        </div>
      </Section>

      <Section title="Minimal" hint="No artifacts or metadata">
        <div className="max-w-[440px]">
          <TaskEnvelopeCard
            taskId="task-0a11"
            contextId="ctx-mission-218"
            owner={{ name: "Source search", role: "search" }}
            state="accepted"
            input="Find prior INC-218 postmortems across the three search indexes."
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
