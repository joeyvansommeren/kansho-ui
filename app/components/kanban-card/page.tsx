"use client";

import * as React from "react";
import { KanbanCard, type KanbanCardData } from "@/components/board/kanban-card";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";

const BASE: KanbanCardData = {
  id: "M-2014",
  title: "Compact audit log payloads above 4KB",
  branch: "audit/m-2014",
  tags: [
    { label: "ops", tone: "accent" },
    { label: "perf", tone: "neutral" },
  ],
  assignees: [
    { initials: "AE", name: "Avery", tone: "avatar" },
    { initials: "SK", name: "Sam", tone: "accent" },
  ],
  status: "running",
  comments: 3,
};

const LANE: KanbanCardData[] = [
  {
    id: "M-2014",
    title: "Compact audit log payloads above 4KB",
    branch: "audit/m-2014",
    tags: [
      { label: "ops", tone: "accent" },
      { label: "perf" },
    ],
    assignees: [
      { initials: "AE", tone: "avatar" },
      { initials: "SK", tone: "accent" },
    ],
    priority: "high",
    status: "running",
    comments: 3,
  },
  {
    id: "M-2013",
    title: "Postmortem draft for INC-218 — failed migration",
    branch: "writes/inc-218",
    tags: [{ label: "writing", tone: "neutral" }],
    assignees: [{ initials: "SK", tone: "accent" }],
    priority: "urgent",
    status: "paused",
    comments: 7,
    attachments: 2,
  },
  {
    id: "M-2012",
    title: "Rotate sandbox secrets and verify ledger entries",
    branch: "ops/rotate",
    tags: [{ label: "security", tone: "danger" }],
    assignees: [
      { initials: "AE", tone: "avatar" },
      { initials: "AB", tone: "badge" },
      { initials: "CD" },
      { initials: "EF" },
    ],
    priority: "medium",
    status: "success",
  },
  {
    id: "M-2011",
    title: "Refresh embeddings for the docs index",
    tags: [{ label: "embed" }],
    assignees: [{ initials: "AE", tone: "avatar" }],
    priority: "low",
    status: "pending",
  },
];

export default function Page() {
  const [selected, setSelected] = React.useState<string>("M-2014");
  return (
    <PlaygroundShell
      title="Kanban card"
      description="The atom of the operator's board. Carries id, title, tags, branch, assignees, priority, and current run status."
      breadcrumb={[{ label: "Kanban card" }]}
    >
      <Section title="Priority matrix" hint="Chip carries label and colour — not colour alone">
        <StateGrid
          cols={4}
          items={(["low", "medium", "high", "urgent"] as const).map((p) => ({
            label: p,
            node: (
              <div className="w-[260px]">
                <KanbanCard
                  card={{
                    ...BASE,
                    id: `M-201${p === "low" ? 1 : p === "medium" ? 2 : p === "high" ? 3 : 4}`,
                    priority: p,
                  }}
                />
              </div>
            ),
          }))}
        />
      </Section>

      <Section title="Selected + overlay preview">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KanbanCard card={LANE[0]} />
          <KanbanCard card={LANE[1]} selected />
          <KanbanCard card={LANE[2]} overlay />
        </div>
      </Section>

      <Section title="Click-to-select lane" hint="Cursor switches to grab on hover">
        <div className="flex w-[300px] flex-col gap-2 rounded-xl border border-border-soft bg-canvas p-2">
          {LANE.map((c) => (
            <KanbanCard
              key={c.id}
              card={c}
              selected={selected === c.id}
              onClick={() => setSelected(c.id)}
            />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
