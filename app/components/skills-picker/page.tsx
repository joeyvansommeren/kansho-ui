"use client";

import * as React from "react";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import {
  SkillsPicker,
  type SkillEntry,
} from "@/components/agent/skills-picker";

const SKILLS: SkillEntry[] = [
  {
    id: "research",
    name: "Research",
    description: "Web + library lookups with citations",
    group: "Knowledge",
    shortcut: "R",
    recentlyUsed: true,
  },
  {
    id: "summarise",
    name: "Summarise",
    description: "Condense long inputs into a brief",
    group: "Knowledge",
    recentlyUsed: true,
  },
  {
    id: "draft",
    name: "Draft",
    description: "Apply the project's voice guide to a brief",
    group: "Writing",
    shortcut: "D",
  },
  {
    id: "translate",
    name: "Translate",
    description: "EN ↔ NL with house style",
    group: "Writing",
  },
  {
    id: "review",
    name: "Code review",
    description: "Static review with style + correctness checks",
    group: "Code",
    shortcut: "C",
  },
  {
    id: "refactor",
    name: "Refactor",
    description: "Multi-file refactor with diffs and tests",
    group: "Code",
  },
  {
    id: "premortem",
    name: "Premortem",
    description: "Imagine failure six months out, work backwards",
    group: "Decisions",
  },
  {
    id: "decision-log",
    name: "Log a decision",
    description: "Append to docs/decisions/",
    group: "Decisions",
  },
];

export default function SkillsPickerPage() {
  const [selected, setSelected] = React.useState<string[]>(["research"]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  return (
    <PlaygroundShell
      title="Skills picker"
      description="The operator surface for choosing which skill the agent should reach for next. Searchable, grouped by domain, with a recently-used shelf."
      breadcrumb={[
        { label: "Skills picker" },
      ]}
    >
      <Section title="Default — single-select">
        <SkillsPicker
          skills={SKILLS}
          selectedIds={selected.slice(0, 1)}
          onSelect={(id) => setSelected([id])}
        />
      </Section>

      <Section title="Multi-select">
        <SkillsPicker
          skills={SKILLS}
          selectedIds={selected}
          multi
          onSelect={toggle}
        />
      </Section>

      <Section title="Empty state — query with no match">
        <SkillsPicker
          skills={SKILLS.filter((s) => s.name.startsWith("Zzz"))}
          placeholder="Try 'embeddings'…"
        />
      </Section>

      <Section title="Anchored to a compose box trigger">
        <div className="flex flex-col items-start gap-3">
          <div className="inline-flex items-center gap-1 rounded-full border border-border-soft bg-surface px-2 py-1 text-[11px] font-medium text-secondary">
            <span className="text-accent">●</span> Skills · Research
          </div>
          <SkillsPicker
            skills={SKILLS}
            selectedIds={["research"]}
            onSelect={(id) => setSelected([id])}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
