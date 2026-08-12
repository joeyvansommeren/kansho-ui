"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  AgentMemoryDrawer,
  type MemoryEntry,
} from "@/components/control-plane/agent-memory-drawer";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const ENTRIES: MemoryEntry[] = [
  {
    id: "m-1",
    kind: "persistent",
    body: "Avery prefers 1-paragraph postmortems with action items in a checklist, not a table.",
    source: "preferences/postmortem-shape",
    tags: ["writing", "postmortem"],
    confidence: 0.94,
    updatedAt: "2026-05-12",
    pinned: true,
  },
  {
    id: "m-2",
    kind: "persistent",
    body: "Audit log compaction drift threshold is 0.5%. Above this, halt and ask before production cut-over.",
    source: "decisions/2026-04-22-audit-compaction.md",
    tags: ["audit", "policy"],
    confidence: 0.99,
    updatedAt: "2026-04-22",
    pinned: true,
  },
  {
    id: "m-3",
    kind: "working",
    body: "Current mission lock is on audit.logs since 14:02:11 — release before idling.",
    source: "run R-1041",
    tags: ["audit", "session"],
    confidence: 0.85,
    updatedAt: "14:02",
  },
  {
    id: "m-4",
    kind: "skill",
    body: "Use the knowledge-base connector for URL ingestion so extracted text stays clean.",
    source: "connector:knowledge-base",
    tags: ["ingest", "connector"],
    confidence: 0.9,
    updatedAt: "2026-05-08",
  },
  {
    id: "m-5",
    kind: "scratch",
    body: "Try halving the chunk size on next iteration — current shape hits planner timeout twice in three runs.",
    tags: ["experiment"],
    confidence: 0.4,
    updatedAt: "14:08",
  },
  {
    id: "m-6",
    kind: "working",
    body: "Slack #incident-218 is muted during quiet hours. Queue messages and flush at 07:00 CEST.",
    source: "policy/slack-quiet-hours",
    tags: ["slack", "policy"],
    confidence: 0.78,
    updatedAt: "13:42",
  },
];

export default function Page() {
  const [open, setOpen] = React.useState(false);
  const [entries, setEntries] = React.useState(ENTRIES);
  const [lastAction, setLastAction] = React.useState("none");

  const pinnedCount = entries.filter((entry) => entry.pinned).length;
  const workingCount = entries.filter((entry) => entry.kind === "working").length;
  const skillCount = entries.filter((entry) => entry.kind === "skill").length;
  const scratchCount = entries.filter((entry) => entry.kind === "scratch").length;

  return (
    <PlaygroundShell
      title="Agent memory drawer"
      description="Right-anchored sheet that lists what the agent currently remembers about you and the work — split into working, persistent, scratch, and skill kinds. Search and filter included, with pin/delete affordances."
      breadcrumb={[{ label: "Agent memory drawer" }]}
    >
      <Section title="Open the drawer" hint="Live demo — counts and action note update when entries are pinned or deleted">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-soft bg-surface p-3">
          <Button size="sm" onClick={() => setOpen(true)}>
            Open memory drawer
          </Button>
          <span className="text-[11px] text-tertiary">
            {entries.length} entries — {pinnedCount} pinned · {workingCount} working · {skillCount} skill · {scratchCount} scratch
          </span>
          <span className="text-[11px] text-tertiary">
            Demo action: <span className="font-mono text-secondary">{lastAction}</span>
          </span>
        </div>
      </Section>

      <AgentMemoryDrawer
        open={open}
        onClose={() => setOpen(false)}
        agent={{ name: "Plan & dispatch", model: "claude-opus-4-7" }}
        entries={entries}
        onPin={(id) => {
          const entry = entries.find((item) => item.id === id);
          if (!entry) return;
          const nextPinned = !entry.pinned;
          setLastAction(`${nextPinned ? "pinned" : "unpinned"} ${id}`);
          setEntries((curr) =>
            curr.map((item) =>
              item.id === id ? { ...item, pinned: nextPinned } : item,
            ),
          );
        }}
        onDelete={(id) => {
          setLastAction(`deleted ${id}`);
          setEntries((curr) => curr.filter((entry) => entry.id !== id));
        }}
      />
    </PlaygroundShell>
  );
}
