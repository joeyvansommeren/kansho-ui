"use client";

import * as React from "react";
import {
  AgentTeamBuilder,
  type TeamMember,
} from "@/components/agent-setup/agent-team-builder";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const INITIAL: TeamMember[] = [
  {
    id: "t-01",
    name: "Plan & dispatch",
    role: "Orchestrator",
    lead: true,
    responsibilities: ["Decompose mission", "Assign tasks", "Verify proofs"],
  },
  {
    id: "t-02",
    name: "Researcher",
    role: "Research",
    responsibilities: ["Gather sources", "Summarise findings"],
  },
  {
    id: "t-03",
    name: "Reviewer",
    role: "Review",
    responsibilities: ["Critique draft", "Flag risks"],
  },
];

const POOL = [
  { id: "p-01", name: "Editor" },
  { id: "p-02", name: "Fact checker" },
  { id: "p-03", name: "Translator" },
];

export default function Page() {
  const [members, setMembers] = React.useState(INITIAL);
  const [pool, setPool] = React.useState(POOL);

  return (
    <PlaygroundShell
      title="Agent team builder"
      description="Assemble agents into a crew, flow, or mission. Each seat carries a role label and responsibility chips so the operator can see who owns what. Add from the available pool; remove from the roster."
      breadcrumb={[{ label: "Agent team builder" }]}
    >
      <Section title="Interactive crew" hint="Add and remove seats">
        <div className="max-w-[520px]">
          <AgentTeamBuilder
            name="Research crew"
            kind="crew"
            members={members}
            available={pool}
            onAdd={(id) => {
              const agent = pool.find((p) => p.id === id);
              if (!agent) return;
              setPool((p) => p.filter((x) => x.id !== id));
              setMembers((m) => [...m, { id: agent.id, name: agent.name, role: "Contributor" }]);
            }}
            onRemove={(id) => {
              const member = members.find((m) => m.id === id);
              if (!member) return;
              setMembers((m) => m.filter((x) => x.id !== id));
              setPool((p) => [...p, { id: member.id, name: member.name }]);
            }}
          />
        </div>
      </Section>

      <Section title="Read-only flow">
        <div className="max-w-[520px]">
          <AgentTeamBuilder
            name="Incident response"
            kind="flow"
            members={[
              { id: "f-01", name: "Triage", role: "First responder", lead: true },
              { id: "f-02", name: "Diagnoser", role: "Root cause" },
              { id: "f-03", name: "Comms", role: "Stakeholder updates" },
            ]}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
