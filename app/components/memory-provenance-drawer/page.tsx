"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  MemoryProvenanceDrawer,
  type ProvenanceEvent,
} from "@/components/memory/memory-provenance-drawer";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

const FACT =
  "Avery prefers one-paragraph postmortems with a checklist of action items.";

const EVENTS: ProvenanceEvent[] = [
  {
    id: "e-1",
    kind: "message",
    title: "Avery · chat",
    excerpt: "Please keep postmortems short — a paragraph plus a checklist beats a big table for me.",
    timestamp: "2026-05-12 14:02",
    actor: "user:avery",
  },
  {
    id: "e-2",
    kind: "tool-call",
    title: "memory.extract",
    excerpt: "Extracted preference candidate from message with 0.91 confidence.",
    timestamp: "2026-05-12 14:02",
    actor: "claude-opus-4-7",
  },
  {
    id: "e-3",
    kind: "file",
    title: "preferences/postmortem-shape.md",
    excerpt: "Wrote durable preference to the user-scoped memory store.",
    timestamp: "2026-05-12 14:03",
  },
  {
    id: "e-4",
    kind: "approval",
    title: "Promotion approved",
    excerpt: "Avery approved promotion from candidate to user-scoped memory.",
    timestamp: "2026-05-12 14:05",
    actor: "user:avery",
  },
];

export default function Page() {
  const [open, setOpen] = React.useState(false);
  return (
    <PlaygroundShell
      title="Memory provenance drawer"
      description="Answers 'where did this memory come from?' — a chain of the message, tool call, file write, and approval that produced the fact. No memory should be unexplainable."
      breadcrumb={[{ label: "Memory provenance drawer" }]}
    >
      <Section title="Open the drawer">
        <div className="rounded-xl border border-border-soft bg-surface p-3">
          <Button size="sm" onClick={() => setOpen(true)}>
            Show provenance
          </Button>
        </div>
      </Section>
      <MemoryProvenanceDrawer
        open={open}
        onClose={() => setOpen(false)}
        fact={FACT}
        events={EVENTS}
      />
    </PlaygroundShell>
  );
}
