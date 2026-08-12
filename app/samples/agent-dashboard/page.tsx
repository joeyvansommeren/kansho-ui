"use client";

import * as React from "react";
import { Section } from "@/components/playground/playground-shell";
import { DemoShell } from "@/components/playground/demo-shell";
import { AgentFleetCard, type AgentFleetItem } from "@/components/control-plane/agent-fleet-row";
import { AgentRunChecklist, type AgentRunChecklistItem } from "@/components/control-plane/agent-run-checklist";
import { TokenBudgetMeter } from "@/components/control-plane/token-budget-meter";
import { CostAttributionRow, type CostAttributionEntry } from "@/components/control-plane/cost-attribution-row";
import { HumanApprovalCard } from "@/components/agent/human-approval-card";
import { ToolCallCard } from "@/components/agent/tool-call-card";
import { MemoryViewer, type MemoryItem } from "@/components/agent/memory-viewer";
import { RunControlBar } from "@/components/agent/run-control-bar";
import { MetricCard } from "@/components/surfaces/metric-card";

const AGENTS: AgentFleetItem[] = [
  { id: "agt-1", name: "orchestrator", model: "claude-opus-4-7", status: "running", load: 0.72, uptime: "2h 14m", mission: { id: "msn-0091", label: "Refactor session auth to jose" }, cost: 0.41 },
  { id: "agt-2", name: "code-agent", model: "claude-sonnet-4-6", status: "running", load: 0.88, uptime: "2h 08m", mission: { id: "msn-0091", label: "Write session.ts + tests" }, cost: 0.29 },
  { id: "agt-3", name: "review-agent", model: "claude-haiku-4-5", status: "paused", load: 0.0, uptime: "1h 52m", mission: { id: "msn-0091", label: "Awaiting diff to review" }, cost: 0.06 },
];

const CHECKLIST_ITEMS: AgentRunChecklistItem[] = [
  { id: "1", label: "Read session.ts and audit HMAC signing", status: "success", actor: "orchestrator", duration: "1.2s", tokens: 1840 },
  { id: "2", label: "Design replacement: jose SignJWT + rotating secret", status: "success", actor: "claude-opus-4-7", duration: "11.4s", tokens: 4120, cost: 0.06 },
  {
    id: "3", label: "Implement new session module", status: "running", actor: "claude-sonnet-4-6", duration: "38.2s", tokens: 8240, cost: 0.12,
    children: [
      { id: "3a", label: "Write src/auth/session.ts", status: "success", actor: "code-agent", duration: "12.1s" },
      { id: "3b", label: "Write src/auth/secret.ts", status: "success", actor: "code-agent", duration: "4.8s" },
      { id: "3c", label: "Update package.json — add jose@5.2.1", status: "success", actor: "code-agent", duration: "0.3s" },
      { id: "3d", label: "Write tests/auth.test.ts", status: "running", actor: "code-agent", duration: "8.4s" },
    ],
  },
  { id: "4", label: "Run test suite and confirm coverage", status: "pending", actor: "code-agent" },
  { id: "5", label: "Request human review for permission scope change", status: "pending", actor: "orchestrator" },
];

const MEMORY_ITEMS: MemoryItem[] = [
  { id: "m1", kind: "working", fact: "Replace HMAC session signing with jose v5. Scope: src/auth/**. Constraint: do not change public API surface.", confidence: 0.95, source: "orchestrator plan v2" },
  { id: "m2", kind: "persistent", fact: "jose pinned at 5.2.1 — v5.3 has breaking key import changes.", confidence: 0.9, source: "memory-agent" },
  { id: "m3", kind: "working", fact: "verifySession returns null on tampered token — expected AuthError. Fix: propagate error, don't swallow.", confidence: 0.85, source: "test runner" },
  { id: "m4", kind: "working", fact: "SESSION_SECRET confirmed as env var name (from .env.example).", confidence: 0.7, source: "code-agent scan" },
];

const COST_ENTRIES: CostAttributionEntry[] = [
  { id: "c1", kind: "agent", label: "claude-opus-4-7", tokens: 14200, cost: 0.41, share: 0.54 },
  { id: "c2", kind: "agent", label: "claude-sonnet-4-6", tokens: 28400, cost: 0.29, share: 0.38 },
  { id: "c3", kind: "tool", label: "filesystem reads (×48)", tokens: 0, cost: 0.00, share: 0.0 },
  { id: "c4", kind: "mission", label: "msn-0091 total", tokens: 42600, cost: 0.76, share: 1.0 },
];

export default function AgentDashboardPage() {
  const [runState, setRunState] = React.useState<"running" | "paused" | "idle">("running");

  return (
    <DemoShell
      active="dashboard"
      breadcrumb={[{ label: "Dashboard" }, { label: "msn-0091" }]}
      title="Agent Dashboard — msn-0091"
    >
      {/* run control */}
      <div className="flex items-center gap-3">
        <span className="font-mono text-[11px] text-tertiary">run_01hwf4m8kj2nqp7r · 2h 14m</span>
        <RunControlBar
          state={runState}
          onPause={() => setRunState("paused")}
          onResume={() => setRunState("running")}
          onCancel={() => setRunState("idle")}
        />
      </div>

      {/* stat row */}
      <Section title="">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard label="Active agents" value="3" delta={2} deltaLabel="running" />
          <MetricCard label="Steps done" value="8 / 14" hint="6 remaining" />
          <MetricCard label="Tokens used" value="42,600" delta={1240} deltaLabel="/min" />
          <MetricCard label="Spend so far" value="$0.76" deltaLabel="+$0.04/min" />
        </div>
      </Section>

      {/* two-column main layout */}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* left: checklist + fleet + tool call */}
        <div className="flex flex-col gap-6">
          <Section title="Run timeline">
            <AgentRunChecklist items={CHECKLIST_ITEMS} density="comfortable" />
          </Section>

          <Section title="Active tool call">
            <ToolCallCard
              toolName="write_file"
              status="running"
              input={{ path: "tests/auth.test.ts", lines: 84 }}
            />
          </Section>

          <Section title="Fleet">
            <div className="flex flex-col gap-2">
              {AGENTS.map((a) => (
                <AgentFleetCard key={a.id} agent={a} />
              ))}
            </div>
          </Section>

          <Section title="Cost attribution">
            <div className="flex flex-col gap-1">
              {COST_ENTRIES.map((e) => (
                <CostAttributionRow key={e.id} entry={e} />
              ))}
            </div>
          </Section>
        </div>

        {/* right: approval + memory + budget */}
        <div className="flex flex-col gap-6">
          <Section title="Needs approval">
            <HumanApprovalCard
              agent={{ name: "code-agent", initials: "CA" }}
              action="Write .env.local — append SESSION_SECRET"
              summary="jose requires a 256-bit symmetric key as SESSION_SECRET. Agent wants to append it to .env.local so the dev server picks it up automatically."
              urgency="medium"
              staticPreview
            />
          </Section>

          <Section title="Working memory">
            <MemoryViewer items={MEMORY_ITEMS} />
          </Section>

          <Section title="Token budget">
            <TokenBudgetMeter
              used={42600}
              max={100000}
              cost={0.76}
              costMax={2.0}
              scope="mission"
              forecast="will hit spend cap in ~82m at current rate"
            />
          </Section>
        </div>
      </div>
    </DemoShell>
  );
}
