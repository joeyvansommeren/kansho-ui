"use client";

import * as React from "react";
import {
  ArtifactStack,
  type ArtifactStackItem,
} from "@/components/tasks/artifact-stack";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const ARTIFACTS: ArtifactStackItem[] = [
  {
    id: "1",
    type: "patch",
    title: "fix/retry-backoff.diff",
    source: "Code agent",
    createdAt: "1m ago",
    size: "3.1 KB",
    confidence: 0.96,
    state: "ready",
  },
  {
    id: "2",
    type: "file",
    title: "postmortem-draft.md",
    source: "Audit writer",
    createdAt: "2m ago",
    size: "12.4 KB",
    state: "generating",
  },
  {
    id: "3",
    type: "screenshot",
    title: "dashboard-after-fix.png",
    source: "Browser agent",
    createdAt: "5m ago",
    size: "248 KB",
    confidence: 0.88,
    state: "ready",
  },
  {
    id: "4",
    type: "json",
    title: "timeline.json",
    source: "Audit writer",
    createdAt: "6m ago",
    size: "6.0 KB",
    state: "partial",
  },
  {
    id: "5",
    type: "chart",
    title: "error-rate-over-time",
    source: "Metrics agent",
    createdAt: "8m ago",
    state: "stale",
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Artifact stack"
      description="A vertical stack of generated artifacts — files, screenshots, reports, patches, structured JSON, charts, links. Keeps the rows aligned and surfaces an empty state; per-row rendering is delegated to the artifact preview row."
      breadcrumb={[{ label: "Artifact stack" }]}
    >
      <Section title="Populated" hint="Mixed types and states · Static preview: artifact actions require host callbacks">
        <div className="max-w-[560px]">
          <ArtifactStack
            title="Generated artifacts"
            artifacts={ARTIFACTS}
            onOpen={() => undefined}
            onDownload={() => undefined}
            onCopy={() => undefined}
          />
        </div>
      </Section>

      <Section title="Empty" hint="Nothing generated yet">
        <div className="max-w-[560px]">
          <ArtifactStack title="Generated artifacts" artifacts={[]} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
