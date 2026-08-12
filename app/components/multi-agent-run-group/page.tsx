"use client";

import { MultiAgentRunGroup } from "@/components/agent-setup/multi-agent-run-group";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";
import { StatusPill } from "@/components/agent/status-pill";
import {
  LIFECYCLE_META,
  type LifecycleState,
} from "@/components/agent-setup/setup-states";

const STATES: LifecycleState[] = [
  "idle",
  "queued",
  "running",
  "waiting-peer",
  "waiting-user",
  "failed",
  "done",
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Multi-agent run group"
      description="One parent run fanned out across child agent runs. Surfaces the aggregate lifecycle state, total cost and time, and any blockers holding the group up."
      breadcrumb={[{ label: "Multi-agent run group" }]}
    >
      <Section title="Lifecycle states">
        <StateGrid
          cols={4}
          items={STATES.map((s) => ({
            label: s,
            node: (
              <StatusPill
                status={LIFECYCLE_META[s].pill}
                label={LIFECYCLE_META[s].label}
              />
            ),
          }))}
        />
      </Section>

      <Section title="Running group with a blocker">
        <div className="max-w-[640px]">
          <MultiAgentRunGroup
            id="R-4801"
            title="Ship release notes for 2.14"
            state="waiting-peer"
            totalCost={3.42}
            totalDuration="4m 12s"
            childRuns={[
              {
                id: "c-01",
                agent: "Changelog reader",
                state: "done",
                task: "Collected 38 merged PRs since 2.13",
                cost: 0.41,
                duration: "22s",
              },
              {
                id: "c-02",
                agent: "Drafter",
                state: "running",
                task: "Writing the highlights section",
                cost: 1.88,
                duration: "2m 40s",
              },
              {
                id: "c-03",
                agent: "Reviewer",
                state: "waiting-peer",
                task: "Waiting on the drafter to finish",
                cost: 0.0,
              },
              {
                id: "c-04",
                agent: "Publisher",
                state: "queued",
                task: "Will post to the blog once reviewed",
              },
            ]}
            blockers={[
              "Reviewer is blocked until the drafter completes the highlights section.",
              "Publisher needs a human approval before posting externally.",
            ]}
          />
        </div>
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview callbacks show Retry and Resolve. Without the handlers the rows are inert."
      >
        <div className="max-w-[640px]">
          <MultiAgentRunGroup
            id="R-4802"
            title="Backfill invoice embeddings"
            state="failed"
            totalCost={1.12}
            totalDuration="1m 40s"
            childRuns={[
              {
                id: "c-11",
                agent: "Loader",
                state: "done",
                task: "Loaded 4,210 invoices",
                cost: 0.4,
                duration: "18s",
              },
              {
                id: "c-12",
                agent: "Embedder",
                state: "failed",
                task: "Crashed at item 4,210 — out of memory",
                cost: 0.72,
                duration: "1m 22s",
              },
            ]}
            blockers={["Embedder must succeed before the writer can persist vectors."]}
            onRetryChild={() => {}}
            onResolveBlocker={() => {}}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
