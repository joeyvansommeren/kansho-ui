"use client";

import * as React from "react";
import {
  Activity,
  Boxes,
  Cpu,
  FileText,
  GitBranch,
  Home,
  KeyRound,
  LayoutGrid,
  LifeBuoy,
  ListChecks,
  Settings,
  Sparkles,
  Wrench,
} from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { SideNav } from "@/components/shell/side-nav";

export default function Page() {
  return (
    <PlaygroundShell
      title="Side nav"
      description="Primary navigation column. 244px fixed, soft chrome, white-pill active state. Grouped sections, optional badges, status dots, and a footer slot."
      breadcrumb={[{ label: "Side nav" }]}
    >
      <Section title="Default" hint="Expanded — 244px">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <div className="h-[560px]">
            <SideNav
              workspace={{ name: "Helix Labs", initials: "H", role: "Production" }}
              sections={[
                {
                  id: "overview",
                  items: [
                    { id: "home", label: "Home", icon: Home, active: true },
                    { id: "inbox", label: "Inbox", icon: Activity, badge: 3 },
                    { id: "missions", label: "Missions", icon: ListChecks, badge: 12 },
                  ],
                },
                {
                  id: "agents",
                  label: "Agents",
                  collapsible: true,
                  items: [
                    { id: "fleet", label: "Fleet", icon: Boxes, status: "live" },
                    { id: "process", label: "Process inspector", icon: Cpu },
                    { id: "skills", label: "Skills", icon: Sparkles },
                    { id: "tools", label: "Tools", icon: Wrench, status: "warning" },
                  ],
                },
                {
                  id: "workspace",
                  label: "Workspace",
                  collapsible: true,
                  items: [
                    { id: "boards", label: "Boards", icon: LayoutGrid },
                    { id: "runs", label: "Runs", icon: GitBranch, badge: "new" },
                    { id: "docs", label: "Docs", icon: FileText },
                    { id: "secrets", label: "Secrets", icon: KeyRound, disabled: true },
                  ],
                },
              ]}
              footer={
                <div
                  className="flex flex-col gap-0.5 text-[12px]"
                  data-preview
                  aria-label="Footer actions (static preview)"
                >
                  <div
                    role="presentation"
                    className="flex h-7 cursor-default items-center gap-2 rounded-md px-2 text-secondary"
                  >
                    <LifeBuoy className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Help & support
                  </div>
                  <div
                    role="presentation"
                    className="flex h-7 cursor-default items-center gap-2 rounded-md px-2 text-secondary"
                  >
                    <Settings className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Settings
                  </div>
                </div>
              }
            />
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
