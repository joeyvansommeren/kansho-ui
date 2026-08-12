"use client";

import * as React from "react";
import {
  AgentFleetCard,
  AgentFleetRow,
  type AgentFleetItem,
} from "@/components/control-plane/agent-fleet-row";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const FLEET: AgentFleetItem[] = [
  {
    id: "a-01",
    name: "Plan & dispatch",
    model: "claude-opus-4-7",
    role: "orchestrator",
    status: "running",
    mission: { id: "M-2014", label: "Compact audit log payloads above 4KB" },
    uptime: "6d 4h",
    load: 0.72,
    tokens: 412000,
    cost: 9.84,
    branch: "audit/m-2014",
    skills: ["plan", "delegate", "summarise", "rate-limit", "branch"],
  },
  {
    id: "a-02",
    name: "Audit writer",
    model: "claude-sonnet-4-6",
    role: "writer",
    status: "paused",
    mission: { id: "M-2013", label: "Postmortem draft — INC-218" },
    uptime: "14d 11h",
    load: 0.18,
    tokens: 88000,
    cost: 1.32,
    skills: ["markdown", "summarise", "tone"],
  },
  {
    id: "a-03",
    name: "Embedder",
    model: "voyage-3",
    role: "indexer",
    status: "running",
    mission: { id: "M-2015", label: "Refresh embeddings for docs index" },
    uptime: "2d 1h",
    load: 0.91,
    tokens: 1240000,
    cost: 2.48,
    skills: ["chunk", "embed", "store"],
  },
  {
    id: "a-04",
    name: "Vault rotator",
    model: "claude-haiku-4-5",
    role: "secops",
    status: "success",
    mission: { id: "M-2012", label: "Rotate sandbox secrets" },
    uptime: "31d",
    load: 0.04,
    tokens: 18000,
    cost: 0.06,
    skills: ["vault", "rotate", "audit"],
  },
  {
    id: "a-05",
    name: "Slack notifier",
    model: "claude-haiku-4-5",
    role: "comms",
    status: "error",
    mission: { id: "M-2011", label: "Coalesce alerts" },
    uptime: "9d",
    load: 0.42,
    tokens: 6400,
    cost: 0.02,
    branch: "ops/coalesce",
  },
];

export default function Page() {
  const [selected, setSelected] = React.useState("a-01");
  return (
    <PlaygroundShell
      title="Agent fleet row / card"
      description="Two densities for the agent fleet view. Rows live inside an operator table; cards live on a compact dashboard. Both surface load, uptime, current mission, and spend at a glance. Selecting an item is a toggle (aria-pressed) shown on the accent tint — the same semantics in both presentations."
      breadcrumb={[{ label: "Agent fleet" }]}
    >
      <Section
        title="Selectable fleet — row and card share one selection language"
        hint="Click to select; selection reads on the accent tint via aria-pressed"
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
            {FLEET.slice(0, 3).map((a) => (
              <AgentFleetRow
                key={a.id}
                agent={a}
                selected={selected === a.id}
                onClick={() => setSelected(a.id)}
              />
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {FLEET.slice(0, 3).map((a) => (
              <AgentFleetCard
                key={a.id}
                agent={a}
                selected={selected === a.id}
                onClick={() => setSelected(a.id)}
              />
            ))}
          </div>
        </div>
      </Section>

      <Section title="Fleet table — row density" hint="Static (non-interactive) rows">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
          {FLEET.map((a) => (
            <AgentFleetRow key={a.id} agent={a} />
          ))}
        </div>
      </Section>

      <Section title="Fleet grid — compact card">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FLEET.map((a) => (
            <AgentFleetCard key={a.id} agent={a} />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
