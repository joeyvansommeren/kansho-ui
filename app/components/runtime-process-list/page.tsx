"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { RuntimeProcessList } from "@/components/workspace/runtime-process-list";
import {
  DEMO_ACTIVE_PROCESSES,
  DEMO_COMPLETED_RUNS,
  DEMO_LAST_TURN_CHANGES,
  DEMO_REVIEW,
} from "@/components/workspace/workspace-demo-data";

export default function Page() {
  return (
    <PlaygroundShell
      title="Runtime process list"
      description="Processes-tab content: last-turn file changes, active processes, completed tool runs, and the review state for the turn."
      breadcrumb={[{ label: "Runtime process list" }]}
    >
      <Section title="Populated">
        <div className="max-w-[360px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <RuntimeProcessList
            lastTurnChanges={DEMO_LAST_TURN_CHANGES}
            activeProcesses={DEMO_ACTIVE_PROCESSES}
            completedRuns={DEMO_COMPLETED_RUNS}
            review={DEMO_REVIEW}
          />
        </div>
      </Section>

      <Section title="Empty">
        <div className="h-[200px] max-w-[360px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <RuntimeProcessList />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Group by lifecycle: last-turn changes, active processes, completed runs.",
            "Pass the review state so approval status rides alongside the runs.",
          ]}
          donts={[
            "Mix file-context detail in here — that lives in the files & context list.",
          ]}
          whenToUse="The runtime side panel's live view of processes and turn changes."
          whenNotToUse="A historical audit trail — use the audit log."
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "lastTurnChanges", type: "RuntimeFileChange[]", description: "Files touched in the most recent turn." },
            { prop: "activeProcesses", type: "RuntimeProcess[]", description: "Currently running processes." },
            { prop: "completedRuns", type: "RuntimeProcess[]", description: "Finished tool runs." },
            { prop: "review", type: "RuntimeReviewState", description: "Review / approval state for the turn." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
