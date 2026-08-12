"use client";

import * as React from "react";
import { DemoShell } from "@/components/playground/demo-shell";
import { SessionOverview } from "@/components/workspace/session-overview";
import { DEMO_LAUNCHER_SESSIONS } from "@/components/workspace/workspace-demo-data";

export default function Page() {
  const [selected, setSelected] = React.useState("l-002");
  return (
    <DemoShell
      active="sessions"
      title="Session overview"
      description="The launcher shell: a large search up top, a recent-sessions list below covering pinned, running, recent, failed and archived states, and a new-session action aligned right. Built on the workspace AgentSession family."
      breadcrumb={[{ label: "Sessions" }, { label: "Session overview" }]}
    >
      <div className="mx-auto max-w-[680px]">
        <SessionOverview
          sessions={DEMO_LAUNCHER_SESSIONS}
          selectedId={selected}
          onSelect={(s) => setSelected(s.id)}
        />
      </div>
    </DemoShell>
  );
}
