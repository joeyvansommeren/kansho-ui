"use client";

import * as React from "react";
import { Bug, GitPullRequest, Sparkles } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  AgentSessionsSidebar,
  type SessionGroup,
} from "@/components/workspace/agent-sessions-sidebar";
import { DEMO_SESSIONS } from "@/components/workspace/workspace-demo-data";
import type { AgentSession } from "@/components/workspace/workspace-types";

/** Sessions that hold an ordered set of runs, for the nesting demo. */
const NESTED_SESSIONS: AgentSession[] = [
  {
    id: "n-001",
    title: "Compact the audit log writer",
    workspace: "agent-platform",
    icon: GitPullRequest,
    time: "now",
    running: true,
    runs: [
      { id: "n-001-r1", status: "failed", time: "12m" },
      { id: "n-001-r2", status: "done", time: "6m" },
      { id: "n-001-r3", status: "running", time: "now" },
    ],
  },
  {
    id: "n-002",
    title: "Fix flaky session-token test",
    workspace: "agent-platform",
    icon: Bug,
    time: "6m",
    runs: [
      { id: "n-002-r1", status: "done", time: "20m" },
      { id: "n-002-r2", status: "done", time: "6m" },
    ],
  },
  {
    id: "n-003",
    title: "Draft release notes",
    workspace: "growth",
    icon: Sparkles,
    time: "1h",
    // A single run keeps the flat row, but reserves the chevron column so its
    // title still aligns with the nested siblings above.
    runs: [{ id: "n-003-r1", status: "done", time: "1h" }],
  },
];

const GROUPS: SessionGroup[] = [
  {
    id: "g-platform",
    project: { name: "agent-platform" },
    branch: "feat/usage-billing",
    sessions: DEMO_SESSIONS.filter((s) => s.workspace === "agent-platform").slice(0, 3),
  },
  {
    id: "g-research",
    project: { name: "research" },
    sessions: DEMO_SESSIONS.filter((s) => s.workspace === "research"),
  },
  {
    id: "g-growth",
    project: { name: "growth" },
    sessions: DEMO_SESSIONS.filter((s) => s.workspace === "growth"),
  },
];

export default function Page() {
  const [selected, setSelected] = React.useState("s-001");
  const [selectedRunId, setSelectedRunId] = React.useState<string>();
  return (
    <PlaygroundShell
      title="Agent sessions sidebar"
      description="The workspace left rail: new-session action, search, an all-sessions filter, the session list, and settings/help pinned at the bottom. Collapses to an icon-only rail."
      breadcrumb={[{ label: "Agent sessions sidebar" }]}
    >
      <Section title="Expanded" hint="Selection is live; Settings and Help are static-preview callbacks">
        <div className="h-[440px] overflow-hidden rounded-xl border border-border-soft">
          <AgentSessionsSidebar
            sessions={DEMO_SESSIONS}
            selectedId={selected}
            onSelect={(s) => setSelected(s.id)}
            // Showcase-only handlers so the footer renders in the docs.
            onSettings={() => {}}
            onHelp={() => {}}
            className="h-full"
          />
        </div>
      </Section>

      <Section
        title="Grouped by project"
        hint="Project grouping and selection are live; Settings and Help are static-preview callbacks"
      >
        <div className="h-[440px] overflow-hidden rounded-xl border border-border-soft">
          <AgentSessionsSidebar
            sessions={DEMO_SESSIONS}
            groups={GROUPS}
            selectedId={selected}
            onSelect={(s) => setSelected(s.id)}
            onSettings={() => {}}
            onHelp={() => {}}
            className="h-full"
          />
        </div>
      </Section>

      <Section
        title="With run nesting"
        hint="Run expansion and selection are live; Settings and Help are static-preview callbacks."
      >
        <div className="h-[440px] overflow-hidden rounded-xl border border-border-soft">
          <AgentSessionsSidebar
            sessions={NESTED_SESSIONS}
            selectedId={selected}
            onSelect={(s) => {
              setSelected(s.id);
              setSelectedRunId(undefined);
            }}
            selectedRunId={selectedRunId}
            onSelectRun={(s, run) => {
              setSelected(s.id);
              setSelectedRunId(run.id);
            }}
            defaultExpandedIds={["n-001"]}
            onSettings={() => {}}
            onHelp={() => {}}
            className="h-full"
          />
        </div>
      </Section>

      <Section title="Collapsed to icons" hint="Settings and Help are static-preview callbacks">
        <div className="h-[440px] overflow-hidden rounded-xl border border-border-soft">
          <AgentSessionsSidebar
            sessions={DEMO_SESSIONS}
            selectedId={selected}
            collapsed
            onSettings={() => {}}
            onHelp={() => {}}
            className="h-full"
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
