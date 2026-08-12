"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { SessionOverview } from "@/components/workspace/session-overview";
import { DEMO_LAUNCHER_SESSIONS } from "@/components/workspace/workspace-demo-data";

export default function Page() {
  const [selected, setSelected] = React.useState("l-002");
  const [demoEvent, setDemoEvent] = React.useState("No action yet");
  return (
    <PlaygroundShell
      title="Session overview"
      description="The assembled launcher: a large search at the top with a new-session button aligned right, and a recent-sessions list below covering pinned, running, recent, failed, and archived. Typing a query with no match falls back to the no-results empty state."
      breadcrumb={[{ label: "Session overview" }]}
    >
      <p className="text-[12px] text-secondary" role="status">
        Demo event: {demoEvent}
      </p>
      <Section title="Launcher" hint="search · recent list · new session">
        <div className="max-w-[640px]">
          <SessionOverview
            sessions={DEMO_LAUNCHER_SESSIONS}
            selectedId={selected}
            onSelect={(s) => setSelected(s.id)}
            onNewSession={() => setDemoEvent("New session requested")}
          />
        </div>
      </Section>

      <Section title="No results" hint="search the demo for an unknown term to see this state">
        <div className="max-w-[640px]">
          <SessionOverview
            sessions={[]}
            onNewSession={() => setDemoEvent("New session requested")}
          />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Pass a selectedId and onSelect to drive a master-detail launcher.",
            "Wire onNewSession to the header create action.",
          ]}
          donts={[
            "Use it as a full session table with sorting — reach for DataTable.",
          ]}
          whenToUse="A launcher's recent-sessions panel with search and a create action."
          whenNotToUse="Dense tabular session data with columns and sorting."
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "sessions", type: "AgentSession[]", required: true, description: "Sessions to list; empty renders the no-results state." },
            { prop: "listLabel", type: "string", description: "Heading above the list." },
            { prop: "selectedId", type: "string", description: "Currently selected session id." },
            { prop: "onSelect", type: "(session) => void", description: "Fires when a session row is chosen." },
            { prop: "onNewSession", type: "() => void", description: "Fires from the header create action." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
