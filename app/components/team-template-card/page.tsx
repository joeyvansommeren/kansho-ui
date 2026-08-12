"use client";

import * as React from "react";
import { TeamTemplateCard } from "@/components/agent-setup/team-template-card";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const TEMPLATES = [
  {
    id: "tpl-code",
    name: "Code-review crew",
    category: "Engineering",
    description: "Reads a diff, runs the tests, critiques the change, and writes a verdict.",
    roles: [
      { role: "Diff reader", model: "claude-sonnet-4-6" },
      { role: "Test runner", model: "claude-haiku-4-5" },
      { role: "Reviewer", model: "claude-opus-4-7" },
    ],
  },
  {
    id: "tpl-research",
    name: "Research crew",
    category: "Research",
    description: "Gathers sources, fact-checks claims, and writes a cited brief.",
    roles: [
      { role: "Researcher", model: "claude-sonnet-4-6" },
      { role: "Fact checker", model: "claude-sonnet-4-6" },
      { role: "Editor", model: "claude-opus-4-7" },
    ],
  },
  {
    id: "tpl-support",
    name: "Support escalation crew",
    category: "Support",
    description: "Triages a ticket, drafts a reply, and escalates anything risky to a human.",
    roles: [
      { role: "Triage", model: "claude-haiku-4-5" },
      { role: "Drafter", model: "claude-sonnet-4-6" },
      { role: "Escalator", model: "claude-opus-4-7" },
    ],
  },
];

export default function Page() {
  const [selected, setSelected] = React.useState("tpl-code");
  return (
    <PlaygroundShell
      title="Team template card"
      description="A reusable team setup — code-review crew, research crew, support escalation, and so on. Shows the roles it provisions and a one-click way to use it."
      breadcrumb={[{ label: "Team template card" }]}
    >
      <Section title="Template gallery" hint="Click a card to select; Use template stays separate">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <TeamTemplateCard
              key={t.id}
              name={t.name}
              category={t.category}
              description={t.description}
              roles={t.roles}
              selected={selected === t.id}
              onClick={() => setSelected(t.id)}
              onUse={() => setSelected(t.id)}
            />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
