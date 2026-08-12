"use client";

import * as React from "react";
import {
  AgentMonitorCard,
  type AgentMonitorItem,
} from "@/components/monitor/agent-monitor-card";
import { StatusLegend } from "@/components/monitor/status-legend";
import type { StatusType } from "@/components/agent/status-types";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const AGENTS: AgentMonitorItem[] = [
  {
    id: "m-01",
    name: "Plan & dispatch",
    role: "orchestrator",
    status: "running",
    activity: "Splitting the audit backlog into five parallel mission lanes.",
    step: { current: 3, total: 7 },
    progress: 0.42,
    elapsed: "4m 12s",
    branch: "audit/m-2014",
    lastEventAt: "8s ago",
    tokens: 412000,
    cost: 9.84,
  },
  {
    id: "m-02",
    name: "Source search",
    role: "search",
    status: "running",
    activity: "Querying 3 indexes for prior INC-218 postmortems.",
    step: { current: 6, total: 9 },
    progress: 0.66,
    elapsed: "1m 47s",
    lastEventAt: "2s ago",
    tokens: 88000,
    cost: 0.41,
  },
  {
    id: "m-03",
    name: "Audit writer",
    role: "writer",
    status: "paused",
    activity: "Waiting on human approval before publishing the draft.",
    step: { current: 4, total: 5 },
    progress: 0.8,
    elapsed: "11m 03s",
    lastEventAt: "1m ago",
    tokens: 204000,
    cost: 3.12,
  },
  {
    id: "m-04",
    name: "Embedder",
    role: "indexer",
    status: "success",
    activity: "Refreshed embeddings for 1,240 docs.",
    elapsed: "2m 38s",
    lastEventAt: "5m ago",
    tokens: 1240000,
    cost: 2.48,
  },
  {
    id: "m-05",
    name: "Slack notifier",
    role: "comms",
    status: "error",
    activity: "Rate-limited by Slack API after 3 retries.",
    elapsed: "0m 09s",
    branch: "ops/coalesce",
    lastEventAt: "12m ago",
    tokens: 6400,
    cost: 0.02,
  },
  {
    id: "m-06",
    name: "Vault rotator",
    role: "secops",
    status: "pending",
    activity: "Queued behind the secrets-rotation window (02:00 UTC).",
    lastEventAt: "queued 3m ago",
  },
];

const STATUS_ORDER: StatusType[] = [
  "running",
  "paused",
  "pending",
  "success",
  "error",
];

export default function Page() {
  const [selected, setSelected] = React.useState<string | null>("m-01");
  const [filter, setFilter] = React.useState<StatusType | null>(null);

  const counts = React.useMemo(() => {
    const map = new Map<StatusType, number>();
    for (const a of AGENTS) map.set(a.status, (map.get(a.status) ?? 0) + 1);
    return map;
  }, []);

  const entries = STATUS_ORDER.filter((s) => counts.has(s)).map((status) => ({
    status,
    count: counts.get(status),
  }));

  const visible = filter
    ? AGENTS.filter((a) => a.status === filter)
    : AGENTS;

  return (
    <PlaygroundShell
      title="Agent monitor card"
      description="A tile in a multi-agent monitoring grid. Where the fleet card reports capacity — model, load, spend — the monitor card reports the run: what each agent is doing now, how far through its plan it is, and when it last moved. The status legend doubles as a live filter."
      breadcrumb={[{ label: "Agent monitor card" }]}
    >
      <Section
        title="Live grid"
        hint="Click a status pill to filter; click a card to select"
      >
        <div className="flex flex-col gap-3">
          <StatusLegend
            variant="pills"
            entries={entries}
            active={filter}
            onSelect={setFilter}
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((agent) => (
              <AgentMonitorCard
                key={agent.id}
                agent={agent}
                selected={selected === agent.id}
                onClick={() =>
                  setSelected(selected === agent.id ? null : agent.id)
                }
              />
            ))}
          </div>
        </div>
      </Section>

      <Section title="Lifecycle states" hint="Each status renders the same card differently">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STATUS_ORDER.map((status) => {
            const base = AGENTS.find((a) => a.status === status) ?? AGENTS[0];
            return (
              <AgentMonitorCard
                key={status}
                agent={{ ...base, id: `state-${status}`, status }}
              />
            );
          })}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
