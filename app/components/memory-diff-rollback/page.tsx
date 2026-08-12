"use client";

import * as React from "react";
import { MemoryDiffRollback } from "@/components/memory/memory-diff-rollback";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";

export default function Page() {
  const [restored, setRestored] = React.useState(false);
  return (
    <PlaygroundShell
      title="Memory diff / rollback"
      description="Before and after for a memory update, with a one-click restore of the previous value. Corrections should never be a black box."
      breadcrumb={[{ label: "Memory diff / rollback" }]}
    >
      <Section title="Updated value" hint={restored ? "restored previous value" : "current"}>
        <div className="max-w-[640px]">
          <MemoryDiffRollback
            before="Avery's local project still uses the legacy runtime."
            after="Avery's local project now uses the current runtime."
            changedBy="corrected from message"
            timestamp="2026-05-26 10:14"
            onRestore={() => setRestored(true)}
          />
        </div>
      </Section>

      <Section title="Restore unavailable">
        <div className="max-w-[640px]">
          <MemoryDiffRollback
            before="Retention window: 1 year."
            after="Retention window: 7 years."
            changedBy="set by org policy"
            timestamp="2026-04-01 09:00"
            restorable={false}
          />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Show before and after side by side with what changed the value.",
            "Offer Restore only when restorable is true and onRestore is supplied.",
          ]}
          donts={[
            "Present a conflict needing a decision here — use the conflict resolver.",
          ]}
          whenToUse="Reviewing and optionally reverting a single memory update."
          whenNotToUse="Resolving contradictory facts — use the conflict resolver."
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "before", type: "string", required: true, description: "Previous value of the memory." },
            { prop: "after", type: "string", required: true, description: "Current value after the update." },
            { prop: "changedBy", type: "string", required: true, description: "What changed it, e.g. 'corrected by Avery'." },
            { prop: "timestamp", type: "string", required: true, description: "When the change happened." },
            { prop: "restorable", type: "boolean", default: "true", description: "Whether the previous value can be restored." },
            { prop: "onRestore", type: "() => void", description: "Fires when Restore is activated." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
