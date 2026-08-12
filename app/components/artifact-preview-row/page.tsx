"use client";

import * as React from "react";
import {
  ArtifactPreviewRow,
  type ArtifactType,
} from "@/components/tasks/artifact-preview-row";
import type { ArtifactState } from "@/components/tasks/task-types";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const TYPES: { type: ArtifactType; title: string; size?: string }[] = [
  { type: "file", title: "postmortem-draft.md", size: "12.4 KB" },
  { type: "screenshot", title: "dashboard-after-fix.png", size: "248 KB" },
  { type: "report", title: "incident-summary.pdf", size: "88 KB" },
  { type: "patch", title: "fix/retry-backoff.diff", size: "3.1 KB" },
  { type: "json", title: "timeline.json", size: "6.0 KB" },
  { type: "chart", title: "error-rate-over-time", size: "—" },
  { type: "link", title: "runbook · retry policy", size: undefined },
];

const STATES: ArtifactState[] = [
  "generating",
  "ready",
  "partial",
  "stale",
  "rejected",
  "replaced",
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Artifact preview row"
      description="One artifact as a dense row: type glyph, title, provenance (source agent, time, size, confidence), lifecycle state, and the three universal actions — open, download, copy."
      breadcrumb={[{ label: "Artifact preview row" }]}
    >
      <Section title="Artifact types" hint="Static preview: Open, Download, and Copy require host callbacks">
        <div className="flex flex-col gap-1.5">
          {TYPES.map((t) => (
            <ArtifactPreviewRow
              key={t.type}
              type={t.type}
              title={t.title}
              source="Audit writer"
              createdAt="2m ago"
              size={t.size}
              confidence={0.92}
              state="ready"
              onOpen={() => undefined}
              onDownload={() => undefined}
              onCopy={() => undefined}
            />
          ))}
        </div>
      </Section>

      <Section title="Artifact states" hint="Static preview: artifact actions require host callbacks">
        <div className="flex flex-col gap-1.5">
          {STATES.map((state) => (
            <ArtifactPreviewRow
              key={state}
              type="file"
              title="postmortem-draft.md"
              source="Audit writer"
              createdAt="2m ago"
              size="12.4 KB"
              state={state}
              onOpen={() => undefined}
              onDownload={() => undefined}
              onCopy={() => undefined}
            />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
