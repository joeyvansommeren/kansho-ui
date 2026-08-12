"use client";

import * as React from "react";
import {
  SkillsManagementPanel,
  type SkillDefinition,
} from "@/components/control-plane/skills-management-panel";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const INITIAL: SkillDefinition[] = [
  {
    id: "source-digest",
    name: "source-digest",
    description: "Summarises new research sources into a review queue.",
    group: "Research",
    author: "avery/skills",
    approxTokens: 14000,
    risk: "low",
    enabled: true,
    default: true,
  },
  {
    id: "dependency-review",
    name: "dependency-review",
    description: "Reviews repository dependency changes and highlights notable risks.",
    group: "Engineering",
    author: "avery/skills",
    approxTokens: 9000,
    risk: "low",
    enabled: true,
  },
  {
    id: "style-check",
    name: "style-check",
    description: "Checks draft copy against a project voice guide.",
    group: "Writing",
    author: "avery/skills",
    approxTokens: 3200,
    risk: "low",
    enabled: true,
  },
  {
    id: "release-risk-review",
    name: "release-risk-review",
    description: "Lists likely release failure modes and practical mitigations.",
    group: "Release",
    author: "avery/skills",
    approxTokens: 7000,
    risk: "low",
    enabled: false,
  },
  {
    id: "vercel:deploy",
    name: "vercel:deploy",
    description: "Deploys the current project to Vercel. Production deploy requires explicit `prod` flag.",
    group: "DevOps",
    author: "vercel/plugin",
    approxTokens: 1800,
    risk: "high",
    enabled: false,
  },
  {
    id: "vercel:env",
    name: "vercel:env",
    description: "Manage Vercel environment variables.",
    group: "DevOps",
    author: "vercel/plugin",
    approxTokens: 900,
    risk: "medium",
    enabled: true,
  },
  {
    id: "playwright-screenshot",
    name: "playwright-screenshot",
    description: "Capture a deterministic browser screenshot of a local or remote URL.",
    group: "Visual",
    author: "playwright/plugin",
    approxTokens: 600,
    risk: "low",
    enabled: false,
  },
];

export default function Page() {
  const [skills, setSkills] = React.useState(INITIAL);
  const [configured, setConfigured] = React.useState<string | null>(null);
  return (
    <PlaygroundShell
      title="Skills management panel"
      description="Workspace-level switchboard for the capabilities exposed to agents. Composes SettingsSection + SettingsRow + Toggle, plus author grouping and a risk tier on each skill."
      breadcrumb={[{ label: "Skills management panel" }]}
    >
      <Section title="Workspace skills">
        <SkillsManagementPanel
          skills={skills}
          onToggle={(id, next) =>
            setSkills((curr) =>
              curr.map((s) => (s.id === id ? { ...s, enabled: next } : s)),
            )
          }
          onConfigure={(id) => setConfigured(id)}
        />
        <p className="mt-2 text-[11px] text-tertiary">
          Demo configure target:{" "}
          <span className="font-mono text-secondary">{configured ?? "none"}</span>
        </p>
      </Section>
    </PlaygroundShell>
  );
}
