"use client";

import * as React from "react";
import {
  AgentRegistryRow,
  type AgentRegistryItem,
} from "@/components/agent-setup/agent-registry-row";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

/** Real timestamps so "last seen" ticks live; the unavailable row keeps a
 * freeform em-dash to show string passthrough. */
const minsAgo = (m: number) => new Date(Date.now() - m * 60_000);

const AGENTS: AgentRegistryItem[] = [
  {
    id: "r-01",
    name: "Plan & dispatch",
    provider: "Anthropic",
    endpoint: "https://api.fleet.internal/agents/plan",
    status: "connected",
    auth: "oauth",
    lastSeen: minsAgo(0.05),
  },
  {
    id: "r-02",
    name: "Embedder",
    provider: "Voyage AI",
    endpoint: "https://api.voyageai.com/v1/embed",
    status: "degraded",
    auth: "api-key",
    lastSeen: minsAgo(2),
  },
  {
    id: "r-03",
    name: "Vault rotator",
    provider: "Self-hosted",
    endpoint: "https://vault.internal/agent",
    status: "auth-expired",
    auth: "mtls",
    lastSeen: minsAgo(60),
  },
  {
    id: "r-04",
    name: "Sandbox runner",
    provider: "Self-hosted",
    endpoint: "https://sandbox.internal/run",
    status: "permission-limited",
    auth: "api-key",
    lastSeen: minsAgo(12),
  },
  {
    id: "r-05",
    name: "Legacy summariser",
    provider: "OpenAI",
    endpoint: "https://api.openai.com/v1/responses",
    status: "disconnected",
    auth: "api-key",
    lastSeen: minsAgo(60 * 24 * 3),
  },
  {
    id: "r-06",
    name: "Image annotator",
    provider: "Self-hosted",
    endpoint: "https://vision.internal/annotate",
    status: "unavailable",
    auth: "none",
    lastSeen: "—",
  },
];

export default function Page() {
  const [selected, setSelected] = React.useState("r-01");
  return (
    <PlaygroundShell
      title="Agent registry row"
      description="One line per registered agent: name, provider, endpoint, connection status, auth requirement, and when it was last seen. Connection states cover connected, degraded, auth expired, permission limited, disconnected, and unavailable."
      breadcrumb={[{ label: "Agent registry row" }]}
    >
      <Section
        title="Selectable registry"
        hint="Click to select; selection reads on the accent tint via aria-pressed"
      >
        <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
          {AGENTS.map((a) => (
            <AgentRegistryRow
              key={a.id}
              agent={a}
              selected={selected === a.id}
              onClick={() => setSelected(a.id)}
            />
          ))}
        </div>
      </Section>

      <Section title="Static table" hint="Non-interactive rows">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
          {AGENTS.map((a) => (
            <AgentRegistryRow key={a.id} agent={a} />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
