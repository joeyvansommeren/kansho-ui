"use client";

import * as React from "react";
import {
  TaskRerouteControl,
  type RerouteAction,
} from "@/components/tasks/task-reroute-control";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  const [last, setLast] = React.useState<RerouteAction | null>(null);

  return (
    <PlaygroundShell
      title="Task reroute control"
      description="The four ways to redirect a task that is not going where it should: reassign to another agent, split into subtasks, duplicate, or mark blocked. The destructive block action carries the danger tone."
      breadcrumb={[{ label: "Task reroute control" }]}
    >
      <Section title="Default" hint="All four actions">
        <div className="flex max-w-[560px] flex-col gap-3">
          <TaskRerouteControl onAction={setLast} />
          <p className="text-[12px] text-tertiary">
            Last action:{" "}
            <span className="font-medium text-secondary">
              {last ?? "none yet"}
            </span>
          </p>
        </div>
      </Section>

      <Section title="Subset" hint="Reassign and split only">
        <div className="max-w-[280px]">
          <TaskRerouteControl actions={["reassign", "split"]} onAction={setLast} />
        </div>
      </Section>

      <Section title="Disabled" hint="Terminal task — no rerouting">
        <div className="max-w-[560px]">
          <TaskRerouteControl disabled />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
