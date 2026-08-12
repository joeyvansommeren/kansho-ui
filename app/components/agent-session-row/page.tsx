"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  AgentSessionRow,
  AgentSessionRunRow,
} from "@/components/workspace/agent-session-row";
import { DEMO_SESSIONS } from "@/components/workspace/workspace-demo-data";
import type { SessionRun } from "@/components/workspace/workspace-types";

/** Real timestamps so the row's <Time> ticks live. */
const minsAgo = (m: number) => new Date(Date.now() - m * 60_000);

const DEMO_RUNS: SessionRun[] = [
  { id: "r1", status: "done", time: minsAgo(12) },
  { id: "r2", status: "failed", time: minsAgo(8) },
  { id: "r3", status: "running", time: minsAgo(0.05) },
  { id: "r4", label: "Retry with --verbose", status: "done", time: minsAgo(2) },
];

export default function Page() {
  const [selected, setSelected] = React.useState("s-001");
  const [selectedRun, setSelectedRun] = React.useState("r3");
  const [unread, setUnread] = React.useState(0);
  return (
    <PlaygroundShell
      title="Agent session row"
      description="A single row in the workspace session list: icon, title, workspace/project, time, and a running or unread indicator. Selected rows bind the accent-soft selection tint."
      breadcrumb={[{ label: "Agent session row" }]}
    >
      <Section title="States" hint="running · unread · selected · idle">
        <div className="max-w-[280px] rounded-xl border border-border-soft bg-sidebar p-2">
          <div className="flex flex-col gap-0.5">
            {DEMO_SESSIONS.map((session) => (
              <AgentSessionRow
                key={session.id}
                session={session}
                selected={selected === session.id}
                onClick={() => setSelected(session.id)}
              />
            ))}
          </div>
        </div>
      </Section>

      <Section
        title="Unread badge pop"
        hint="the badge zooms in quietly only when the count crosses 0 → n"
      >
        <div className="flex flex-col gap-2">
          <div className="max-w-[280px] rounded-xl border border-border-soft bg-sidebar p-2">
            <AgentSessionRow
              session={{
                id: "s-pop",
                title: "Review the retry queue",
                workspace: "agent-platform",
                time: minsAgo(2),
                unread,
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setUnread((n) => (n === 0 ? 3 : 0))}
            className="press-feedback self-start rounded-md border border-border-soft bg-surface px-2.5 py-1 text-[11px] font-medium text-secondary outline-none hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            {unread === 0 ? "Mark 3 unread" : "Clear unread"}
          </button>
        </div>
      </Section>

      <Section
        title="Run rows"
        hint="done (no dot) · failed (red) · running (pulse) · explicit label · selected"
      >
        <div className="max-w-[280px] rounded-xl border border-border-soft bg-sidebar p-2">
          <div className="flex flex-col gap-0.5">
            {DEMO_RUNS.map((run, index) => (
              <AgentSessionRunRow
                key={run.id}
                run={run}
                ordinal={index + 1}
                selected={selectedRun === run.id}
                onClick={() => setSelectedRun(run.id)}
              />
            ))}
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
