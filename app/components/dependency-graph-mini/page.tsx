"use client";

import * as React from "react";
import {
  DependencyGraphMini,
  type DependencyEdge,
} from "@/components/tasks/dependency-graph-mini";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const EDGES: DependencyEdge[] = [
  { id: "1", kind: "blocked-by", task: "Gather sources", taskId: "task-0a11" },
  { id: "2", kind: "approval", task: "Publish approval", taskId: "task-7b3d" },
  { id: "3", kind: "parallel", task: "Refresh embeddings", taskId: "task-44c1" },
  { id: "4", kind: "unlocks", task: "Notify stakeholders", taskId: "task-91ff" },
  { id: "5", kind: "retry", task: "Slack delivery", taskId: "task-12ab" },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Dependency graph mini"
      description="A small dependency view centred on one task. Rather than a full graph layout, it lists typed edges — blocked-by, unlocks, parallel, retry, human approval — radiating from the focused node, which reads well in narrow rails."
      breadcrumb={[{ label: "Dependency graph mini" }]}
    >
      <Section title="Full edge set" hint="All five relationship types">
        <div className="max-w-[480px]">
          <DependencyGraphMini
            current={{ task: "Draft postmortem", taskId: "task-2f9c" }}
            edges={EDGES}
          />
        </div>
      </Section>

      <Section title="Blocked task" hint="Only blocking edges">
        <div className="max-w-[480px]">
          <DependencyGraphMini
            current={{ task: "Publish postmortem", taskId: "task-2f9c" }}
            edges={EDGES.filter((e) =>
              ["blocked-by", "approval"].includes(e.kind),
            )}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
