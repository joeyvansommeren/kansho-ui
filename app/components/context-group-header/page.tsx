"use client";

import * as React from "react";
import { ContextGroupHeader } from "@/components/tasks/context-group-header";
import { TaskLifecycleRow } from "@/components/tasks/task-lifecycle-row";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Context group header"
      description="Groups related tasks, messages, and artifacts under one session or mission context — the A2A contextId. A quiet section header on its own; collapses its children behind a disclosure when given any."
      breadcrumb={[{ label: "Context group header" }]}
    >
      <Section title="Standalone header" hint="No children">
        <ContextGroupHeader
          title="INC-218 postmortem mission"
          contextId="ctx-mission-218"
          owner="Audit crew"
          counts={{ tasks: 5, messages: 23, artifacts: 4 }}
          updatedAt="2m ago"
        />
      </Section>

      <Section title="Collapsible group" hint="Wraps grouped rows">
        <ContextGroupHeader
          title="Q3 dependency upgrade"
          contextId="ctx-upgrade-q3"
          owner="Code review crew"
          counts={{ tasks: 3, messages: 11, artifacts: 2 }}
          updatedAt="14m ago"
        >
          <div className="flex flex-col gap-3">
            <TaskLifecycleRow current="completed" />
            <TaskLifecycleRow current="working" />
            <TaskLifecycleRow current="blocked" />
          </div>
        </ContextGroupHeader>
      </Section>

      <Section title="Minimal" hint="Just the title and id">
        <ContextGroupHeader
          title="Ad-hoc research session"
          contextId="ctx-9f02"
        />
      </Section>
    </PlaygroundShell>
  );
}
