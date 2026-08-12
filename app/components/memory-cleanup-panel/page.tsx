"use client";

import * as React from "react";
import {
  MemoryCleanupPanel,
  type CleanupCandidate,
} from "@/components/memory/memory-cleanup-panel";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

const CANDIDATES: CleanupCandidate[] = [
  {
    id: "c-1",
    fact: "Avery was evaluating project trackers in Q1.",
    reason: "dormant",
    detail: "unused 41d",
  },
  {
    id: "c-2",
    fact: "Planner may time out above 4k chunk size.",
    reason: "low-confidence",
    detail: "32% conf",
  },
  {
    id: "c-3",
    fact: "Session lock on audit.logs from run R-1009.",
    reason: "expired",
    detail: "expired 3d ago",
  },
  {
    id: "c-4",
    fact: "Avery prefers short postmortems.",
    reason: "duplicate",
    detail: "matches f-1",
  },
];

export default function Page() {
  const [candidates, setCandidates] = React.useState(CANDIDATES);
  return (
    <PlaygroundShell
      title="Memory cleanup panel"
      description="Surfaces facts that should probably go — dormant, low-confidence, expired, or duplicated. Keeps the store honest and the retrieval cheap."
      breadcrumb={[{ label: "Memory cleanup panel" }]}
    >
      <Section title="Flagged for cleanup" hint="Purge clears items">
        <div className="max-w-[520px]">
          <MemoryCleanupPanel
            candidates={candidates}
            onPurge={(id) => setCandidates((c) => c.filter((x) => x.id !== id))}
            onPurgeAll={() => setCandidates([])}
          />
        </div>
      </Section>
      <Section title="Tidy state">
        <div className="max-w-[520px]">
          <MemoryCleanupPanel candidates={[]} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
