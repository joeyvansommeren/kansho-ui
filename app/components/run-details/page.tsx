"use client";

import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { RunDetailsPanel } from "@/components/agent/run-details-panel";

export default function RunDetailsPage() {
  return (
    <PlaygroundShell
      title="Run details panel"
      description="The side panel that summarises a run. Identifies the agent, model, timing, cost, progress, and recent steps. Sits in the right rail next to the workspace."
      breadcrumb={[{ label: "Run details" }]}
    >
      <Section title="Running — partial progress" hint="Step disclosure and copy are live; Open trace is a static-preview callback">
        <RunDetailsPanel
          runId="run_8f3a2c1d"
          agent="research-writer"
          status="running"
          model="claude-opus-4.7"
          branch="feature/agent-ux-kit"
          startedAt="14:02 · Today"
          durationMs={184_000}
          tokensIn={48_120}
          tokensOut={6_310}
          costUsd={0.94}
          stepCounts={{ total: 12, complete: 7 }}
          steps={[
            { title: "Read project brief", status: "success", durationMs: 1240 },
            { title: "Search competitor pages", status: "success", durationMs: 8430 },
            { title: "Draft comparison table", status: "running", durationMs: 3200 },
            { title: "Validate sources", status: "pending" },
          ]}
          onCopyRunId={(id) => navigator.clipboard?.writeText(id)}
          onOpenTrace={() => {}}
        />
      </Section>

      <Section title="Complete">
        <RunDetailsPanel
          runId="run_2c91eaf0"
          agent="frontend-build-agent"
          status="success"
          model="claude-sonnet-4.6"
          startedAt="11:48 · Today"
          durationMs={612_000}
          tokensIn={132_400}
          tokensOut={18_120}
          costUsd={2.41}
          stepCounts={{ total: 9, complete: 9 }}
          steps={[
            { title: "Scaffold playground", status: "success", durationMs: 4200 },
            { title: "Build atoms", status: "success", durationMs: 142_000 },
            { title: "Build execution batch 1", status: "success", durationMs: 412_000 },
          ]}
        />
      </Section>

      <Section title="Failed run">
        <RunDetailsPanel
          runId="run_5bd11ffa"
          agent="ingest-pipeline"
          status="error"
          model="claude-haiku-4.5"
          startedAt="09:21 · Today"
          durationMs={32_000}
          tokensIn={4_120}
          tokensOut={210}
          costUsd={0.04}
          stepCounts={{ total: 6, complete: 3, failed: 1 }}
          steps={[
            { title: "Extract inbox URLs", status: "success", durationMs: 2110 },
            { title: "Classify by topic", status: "success", durationMs: 9_120 },
            { title: "Write reference pages", status: "error", durationMs: 4_300 },
          ]}
        />
      </Section>

      <Section title="Paused — needs input">
        <RunDetailsPanel
          runId="run_0f1c9b22"
          agent="workflow-agent"
          status="paused"
          model="claude-opus-4.7"
          branch="main"
          startedAt="A moment ago"
          durationMs={6_400}
          tokensIn={2_120}
          tokensOut={840}
          costUsd={0.02}
          stepCounts={{ total: 4, complete: 1 }}
          steps={[
            { title: "Read PROJECT.md", status: "success", durationMs: 410 },
            { title: "Run database migration", status: "paused" },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
