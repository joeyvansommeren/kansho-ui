"use client";

import * as React from "react";
import { TaskCard } from "@/components/board/task-card";
import { BoardColumnFrame } from "@/components/board/board-column-frame";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";

export default function Page() {
  const [selected, setSelected] = React.useState<string>("write-the-spec");
  const [log, setLog] = React.useState<string>("");

  return (
    <PlaygroundShell
      title="Task card"
      description="The atom of the user's per-project kanban. Lightweight: a title, an optional agent/run chip with cost once handed off, and hover-revealed start/delete actions. Drag-and-drop is the consumer's — native HTML5 drag props pass straight through, no dnd-kit."
      breadcrumb={[{ label: "Task card" }]}
    >
      <Section title="States" hint="Plain note · hand-off available · linked to a run">
        <StateGrid
          cols={3}
          items={[
            {
              label: "plain",
              node: (
                <div className="w-[260px]">
                  <TaskCard title="Draft the onboarding empty state" />
                </div>
              ),
            },
            {
              label: "hand-off available",
              node: (
                <div className="w-[260px]">
                  <TaskCard
                    title="Wire the composer to the run-start path"
                    onStartAgent={() => setLog("start: composer wiring")}
                    onDelete={() => setLog("delete: composer wiring")}
                  />
                </div>
              ),
            },
            {
              label: "linked",
              node: (
                <div className="w-[260px]">
                  <TaskCard
                    title="Compact audit-log payloads above 4KB"
                    agentLabel="claude"
                    tokens={12480}
                    cost={0.04}
                    onClick={() => setLog("open run: audit-log")}
                  />
                </div>
              ),
            },
          ]}
        />
      </Section>

      <Section title="Inside a column" hint="Reuses BoardColumnFrame; the add affordance lives in headerBelow">
        <div className="h-[420px]">
          <BoardColumnFrame
            title="Backlog"
            count={3}
            headerBelow={
              <input
                readOnly
                placeholder="What needs doing?"
                className="mt-2 w-full rounded-md border border-border-soft bg-surface px-2.5 py-1.5 text-[12px] text-primary outline-none placeholder:text-tertiary"
              />
            }
          >
            {[
              { id: "write-the-spec", title: "Write the spec for the export flow" },
              { id: "rename-tokens", title: "Rename the legacy colour tokens" },
              { id: "audit-empty", title: "Audit every empty state for copy" },
            ].map((t) => (
              <TaskCard
                key={t.id}
                title={t.title}
                selected={selected === t.id}
                draggable
                onClick={() => setSelected(t.id)}
                onStartAgent={() => setLog(`start: ${t.id}`)}
                onDelete={() => setLog(`delete: ${t.id}`)}
              />
            ))}
          </BoardColumnFrame>
        </div>
      </Section>

      <Section title="Last action" hint="Actions stop propagation — they never trigger the card's onClick">
        <p className="font-mono text-[12px] text-tertiary">{log || "—"}</p>
      </Section>
    </PlaygroundShell>
  );
}
