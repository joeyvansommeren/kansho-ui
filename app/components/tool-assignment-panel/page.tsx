"use client";

import * as React from "react";
import {
  ToolAssignmentPanel,
  type ToolAssignment,
} from "@/components/agent-setup/tool-assignment-panel";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const INITIAL: ToolAssignment[] = [
  {
    id: "tool-web",
    name: "web.search",
    description: "Query the public web and return ranked results.",
    risk: "low",
    scopes: ["net:read"],
    enabled: true,
    inherited: true,
  },
  {
    id: "tool-shell",
    name: "shell.exec",
    description: "Run shell commands inside the sandbox.",
    risk: "high",
    scopes: ["fs:read", "fs:write", "proc:spawn"],
    enabled: true,
  },
  {
    id: "tool-deploy",
    name: "deploy.publish",
    description: "Promote a build to the staging environment.",
    risk: "high",
    scopes: ["deploy:staging"],
    enabled: false,
  },
  {
    id: "tool-vault",
    name: "vault.read",
    description: "Read secrets from the scoped vault path.",
    risk: "medium",
    scopes: ["vault:sandbox/*"],
    enabled: false,
    inherited: true,
  },
];

export default function Page() {
  const [tools, setTools] = React.useState(INITIAL);
  return (
    <PlaygroundShell
      title="Tool assignment panel"
      description="Per-agent tool enablement. Each tool carries a risk label and the scopes it grants; tools whose state is inherited from the team default are marked so the operator knows when they are overriding versus following policy."
      breadcrumb={[{ label: "Tool assignment panel" }]}
    >
      <Section title="Sandbox runner — tools">
        <div className="max-w-[520px]">
          <ToolAssignmentPanel
            agentName="Sandbox runner"
            tools={tools}
            onToggle={(id, enabled) =>
              setTools((prev) =>
                prev.map((t) => (t.id === id ? { ...t, enabled, inherited: false } : t)),
              )
            }
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
