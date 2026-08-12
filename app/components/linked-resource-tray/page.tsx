"use client";

import * as React from "react";
import {
  LinkedResourceTray,
  type LinkedResource,
} from "@/components/tasks/linked-resource-tray";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const RESOURCES: LinkedResource[] = [
  { id: "1", kind: "file", label: "retry.ts", meta: "+48", onClick: () => {} },
  { id: "2", kind: "tool", label: "shell.run", onClick: () => {} },
  { id: "3", kind: "memory", label: "incident playbook", meta: "0.9", onClick: () => {} },
  { id: "4", kind: "url", label: "status.example.com", onClick: () => {} },
  { id: "5", kind: "branch", label: "fix/retry-backoff", onClick: () => {} },
  { id: "6", kind: "ticket", label: "INC-218", onClick: () => {} },
  { id: "7", kind: "terminal", label: "session-3", onClick: () => {} },
  { id: "8", kind: "browser", label: "headless-chrome", onClick: () => {} },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Linked resource tray"
      description="A compact tray of everything a task is wired to — files, tools, memory, URLs, branches, tickets, terminals, browser sessions. Each chip is a monochrome glyph plus label so the row stays quiet under a busy task card."
      breadcrumb={[{ label: "Linked resource tray" }]}
    >
      <Section title="All resource kinds" hint="Eight link types">
        <div className="max-w-[560px] rounded-xl border border-border-soft bg-surface p-3">
          <LinkedResourceTray resources={RESOURCES} />
        </div>
      </Section>

      <Section title="Focused subset" hint="Files and tools only">
        <div className="max-w-[560px] rounded-xl border border-border-soft bg-surface p-3">
          <LinkedResourceTray
            title="Touched in this turn"
            resources={RESOURCES.filter((r) =>
              ["file", "tool", "terminal"].includes(r.kind),
            )}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
