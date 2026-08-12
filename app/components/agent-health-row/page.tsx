"use client";

import {
  AgentHealthRow,
  type AgentHealthItem,
} from "@/components/agent-setup/agent-health-row";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const AGENTS: AgentHealthItem[] = [
  {
    id: "h-01",
    name: "Plan & dispatch",
    model: "claude-opus-4-7",
    state: "running",
    queueDepth: 3,
    activeTasks: 2,
    contextUsage: 0.62,
    errorRate: 0.0,
    costBurn: 4.2,
  },
  {
    id: "h-02",
    name: "Embedder",
    model: "voyage-3",
    state: "running",
    queueDepth: 41,
    activeTasks: 8,
    contextUsage: 0.91,
    errorRate: 0.02,
    costBurn: 1.1,
  },
  {
    id: "h-03",
    name: "Sandbox runner",
    model: "claude-sonnet-4-6",
    state: "failed",
    queueDepth: 0,
    activeTasks: 0,
    contextUsage: 0.18,
    errorRate: 0.14,
    costBurn: 0.0,
    reason: "Process exited with code 137 (out of memory)",
  },
  {
    id: "h-04",
    name: "Vault rotator",
    model: "claude-haiku-4-5",
    state: "idle",
    queueDepth: 0,
    activeTasks: 0,
    contextUsage: 0.04,
    errorRate: 0.0,
    costBurn: 0.0,
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent health / capacity row"
      description="A capacity-and-health line for one agent: queue depth, active tasks, context usage, error rate, current model, and cost burn. The context bar and number-forward error chip escalate tone as pressure rises."
      breadcrumb={[{ label: "Agent health / capacity row" }]}
    >
      <Section title="Fleet health table">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
          {AGENTS.map((a) => (
            <AgentHealthRow key={a.id} agent={a} />
          ))}
        </div>
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview callbacks show Restart / View logs; without handlers the row states the fallback line"
      >
        <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
          <AgentHealthRow
            agent={AGENTS[2]}
            onRestart={() => {}}
            onViewLogs={() => {}}
          />
          <AgentHealthRow agent={AGENTS[2]} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
