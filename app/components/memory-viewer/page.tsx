"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { MemoryViewer, type MemoryItem } from "@/components/agent/memory-viewer";
import { Toaster, useToast } from "@/components/surfaces/toast";

const ITEMS: MemoryItem[] = [
  {
    id: "1",
    fact: "Customer prefers Postmark for outbound transactional email.",
    kind: "persistent",
    source: "onboarding chat 2026-03-12",
    confidence: 0.95,
    updatedAt: "8w ago",
  },
  {
    id: "2",
    fact: "Stripe API key in this workspace is restricted to read + refund scopes.",
    kind: "persistent",
    source: "tool config",
    confidence: 0.99,
    updatedAt: "2d ago",
  },
  {
    id: "3",
    fact: "Working set: 23 overdue invoices grouped into 17 customers.",
    kind: "working",
    source: "this run",
    confidence: 1,
    updatedAt: "just now",
  },
  {
    id: "4",
    fact: "User typically reviews dunning copy before send.",
    kind: "persistent",
    source: "prior run 2026-04-30",
    confidence: 0.68,
    updatedAt: "3w ago",
  },
  {
    id: "5",
    fact: "Quiet hours: do not send between 21:00 and 08:00 user-local.",
    kind: "persistent",
    source: "manual fact",
    confidence: 0.42,
    updatedAt: "stale",
  },
];

function FullMemoryDemo() {
  const { toast } = useToast();
  const [items, setItems] = React.useState(ITEMS);

  const remove = (id: string) => {
    // Deleting a fact is destructive, but the item and its position are held in
    // the closure so Undo restores it exactly where it was — a live channel.
    const index = items.findIndex((i) => i.id === id);
    if (index < 0) return;
    const removed = items[index];
    setItems((current) => current.filter((i) => i.id !== id));
    toast({
      tone: "neutral",
      title: "Fact deleted",
      description: removed.fact,
      action: {
        label: "Undo",
        onClick: () =>
          setItems((current) => {
            const next = [...current];
            next.splice(Math.min(index, next.length), 0, removed);
            return next;
          }),
      },
    });
  };

  return (
    <Section title="Full memory" hint="Delete and Undo are live; Edit is a static-preview callback">
      <MemoryViewer items={items} onEdit={() => undefined} onDelete={remove} />
    </Section>
  );
}

export default function MemoryViewerPage() {
  return (
    <Toaster>
      <PlaygroundShell
        title="Memory / context viewer"
        description="What the agent currently believes, where it learnt it, and how sure it is. Editable so the user can correct drift."
        breadcrumb={[{ label: "Memory viewer" }]}
      >
        <FullMemoryDemo />

        <Section title="Working memory only">
          <MemoryViewer
            title="Working set"
            items={ITEMS.filter((i) => i.kind === "working")}
          />
        </Section>
      </PlaygroundShell>
    </Toaster>
  );
}
