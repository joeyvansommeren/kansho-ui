"use client";

import * as React from "react";
import {
  MemoryPromotionQueue,
  type ProposedMemory,
} from "@/components/memory/memory-promotion-queue";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

const PROPOSALS: ProposedMemory[] = [
  {
    id: "p-1",
    fact: "Avery batches non-urgent design review requests into a weekly queue.",
    scope: "user-scoped",
    confidence: 0.82,
    reason: "Observed across 4 of the last 5 weeks.",
    source: "pattern · sessions/2026-05",
  },
  {
    id: "p-2",
    fact: "Production cut-overs require two approvals when drift exceeds 0.5%.",
    scope: "organization-shared",
    confidence: 0.95,
    reason: "Stated explicitly in a decision doc; high reuse value.",
    source: "decisions/2026-04-22-audit-compaction.md",
  },
  {
    id: "p-3",
    fact: "The planner times out when chunk size is above 4k tokens.",
    scope: "team-shared",
    confidence: 0.58,
    reason: "Seen twice; below confidence floor — flag for review.",
    source: "run R-1041",
  },
];

const clear = (
  set: React.Dispatch<React.SetStateAction<ProposedMemory[]>>,
  ids: string[],
) => {
  set((c) => c.filter((p) => !ids.includes(p.id)));
};

export default function Page() {
  const [proposals, setProposals] = React.useState(PROPOSALS);
  const [bulkProposals, setBulkProposals] = React.useState(PROPOSALS);
  return (
    <PlaygroundShell
      title="Memory promotion queue"
      description="Proposed memories waiting for user or policy approval before they enter long-term storage. The buyer designs the gate between 'noticed' and 'remembered'."
      breadcrumb={[{ label: "Memory promotion queue" }]}
    >
      <Section title="Live queue" hint="Approve or reject to clear an item">
        <div className="max-w-[520px]">
          <MemoryPromotionQueue
            proposals={proposals}
            onApprove={(id) => setProposals((c) => c.filter((p) => p.id !== id))}
            onReject={(id) => setProposals((c) => c.filter((p) => p.id !== id))}
          />
        </div>
      </Section>
      <Section
        title="Bulk selection"
        hint="Pass onApproveMany/onRejectMany to opt into per-row checkboxes, a select-all header, and an action bar"
      >
        <div className="max-w-[520px]">
          <MemoryPromotionQueue
            proposals={bulkProposals}
            onApprove={(id) => clear(setBulkProposals, [id])}
            onReject={(id) => clear(setBulkProposals, [id])}
            onApproveMany={(ids) => clear(setBulkProposals, ids)}
            onRejectMany={(ids) => clear(setBulkProposals, ids)}
          />
        </div>
      </Section>
      <Section title="Empty state">
        <div className="max-w-[520px]">
          <MemoryPromotionQueue proposals={[]} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
