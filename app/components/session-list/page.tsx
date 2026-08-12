"use client";

import * as React from "react";
import {
  SessionList,
  SessionRow,
  type SessionRowData,
} from "@/components/surfaces/session-row";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

/** Real timestamps so each row's <Time> ticks live. */
const minsAgo = (m: number) => new Date(Date.now() - m * 60_000);

const SESSIONS: SessionRowData[] = [
  {
    id: "S-2014",
    title: "Audit log compaction",
    agent: "code-agent",
    status: "running",
    branch: "audit/m-2014",
    duration: "8m 12s",
    tokens: "182k / 250k",
    cost: "$1.92",
    updatedAt: minsAgo(0.3),
    owner: { name: "Avery", initials: "A" },
  },
  {
    id: "S-2013",
    title: "Postmortem draft — INC-218",
    agent: "writer-agent",
    status: "success",
    branch: "writes/inc-218",
    duration: "4m 33s",
    tokens: "92k",
    cost: "$1.10",
    updatedAt: minsAgo(14),
    owner: { name: "Sam", initials: "S" },
  },
  {
    id: "S-2012",
    title: "Rotate sandbox secrets",
    agent: "ops-agent",
    status: "error",
    branch: "main",
    duration: "27s",
    tokens: "8.4k",
    cost: "$0.11",
    updatedAt: minsAgo(31),
    owner: { name: "Sam", initials: "S" },
  },
  {
    id: "S-2011",
    title: "Refresh embeddings (docs)",
    agent: "embed-agent",
    status: "paused",
    branch: "embed/refresh",
    duration: "12m 41s",
    tokens: "220k",
    cost: "$2.40",
    updatedAt: minsAgo(64),
    owner: { name: "Avery", initials: "A" },
  },
  {
    id: "S-2010",
    title: "Summarise weekly intake",
    agent: "writer-agent",
    status: "skipped",
    branch: "writes/weekly",
    duration: "—",
    tokens: "—",
    cost: "—",
    updatedAt: "Mon",
    owner: { name: "Avery", initials: "A" },
  },
];

export default function Page() {
  const [selected, setSelected] = React.useState<string | undefined>("S-2014");
  return (
    <PlaygroundShell
      title="Session row / list"
      description="The primary list surface for the operator's sessions. Each row is fully self-describing: status, title, agent, branch, duration, spend, owner, and last activity."
      breadcrumb={[{ label: "Session list" }]}
    >
      <Section title="List" hint="Selectable rows">
        <SessionList
          sessions={SESSIONS}
          caption="Recent sessions"
          onSelect={(s) => setSelected(s.id)}
          selectedId={selected}
        />
      </Section>

      <Section title="Standalone row" hint="Used in cards and panels">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
          <SessionRow session={SESSIONS[0]} />
        </div>
      </Section>

      <Section title="Compact density">
        <SessionList sessions={SESSIONS} density="compact" />
      </Section>
    </PlaygroundShell>
  );
}
