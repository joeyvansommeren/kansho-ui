"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { RecentSessionRow } from "@/components/workspace/recent-session-row";
import { DEMO_LAUNCHER_SESSIONS } from "@/components/workspace/workspace-demo-data";

export default function Page() {
  const [selected, setSelected] = React.useState("l-002");
  return (
    <PlaygroundShell
      title="Recent session row"
      description="A launcher row built on the AgentSession shape: lifecycle glyph (or drag handle), session icon, title, workspace, time, and a trailing status icon. Shares the quiet row treatment of the workspace session row."
      breadcrumb={[{ label: "Recent session row" }]}
    >
      <Section title="Lifecycle states" hint="pinned · running · recent · failed · archived">
        <div className="max-w-[520px] rounded-xl border border-border-soft bg-canvas p-2">
          <div className="flex flex-col gap-0.5">
            {DEMO_LAUNCHER_SESSIONS.map((session) => (
              <RecentSessionRow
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
        title="Drag handle"
        hint="Static preview: visual affordance only; the host supplies drag-and-drop and reordering"
      >
        <div className="max-w-[520px] rounded-xl border border-border-soft bg-canvas p-2">
          <div className="flex flex-col gap-0.5">
            {DEMO_LAUNCHER_SESSIONS.slice(0, 3).map((session) => (
              <RecentSessionRow key={session.id} session={session} draggable />
            ))}
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
