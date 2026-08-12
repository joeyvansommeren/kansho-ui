"use client";

import * as React from "react";
import { MemoryConflictResolver } from "@/components/memory/memory-conflict-resolver";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";

export default function Page() {
  const [resolution, setResolution] = React.useState("unresolved");
  return (
    <PlaygroundShell
      title="Memory conflict resolver"
      description="When a new fact contradicts an active one, the user decides: keep both, merge, or delete the old. Old vs new is shown side by side with source and confidence."
      breadcrumb={[{ label: "Memory conflict resolver" }]}
    >
      <Section title="Old vs new" hint={`Last action: ${resolution}`}>
        <div className="max-w-[640px]">
          <MemoryConflictResolver
            existing={{
              fact: "Avery's local project still uses the legacy runtime.",
              confidence: 0.88,
              source: "message · 2025-11-02",
              timestamp: "2025-11-02",
            }}
            incoming={{
              fact: "Avery's local project now uses the current runtime.",
              confidence: 0.93,
              source: "message · 2026-05-26",
              timestamp: "2026-05-26",
            }}
            onResolve={setResolution}
          />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Show the existing and incoming facts side by side with their confidence and source.",
            "Let the operator choose keep-both, merge, or delete-old explicitly.",
          ]}
          donts={[
            "Auto-resolve a conflict without surfacing it.",
            "Hide which fact is currently active.",
          ]}
          whenToUse="When an incoming fact contradicts a stored one and a human must decide."
          whenNotToUse="Non-conflicting memory updates — use the diff / rollback card."
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "existing", type: "ConflictSide", required: true, description: "The active fact: fact, confidence, source, timestamp." },
            { prop: "incoming", type: "ConflictSide", required: true, description: "The conflicting incoming fact." },
            { prop: "onResolve", type: "(resolution) => void", description: "Fires with 'keep-both' | 'merge' | 'delete-old'." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
