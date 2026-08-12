"use client";

import {
  Activity,
  Boxes,
  Cpu,
  GitBranch,
  Home,
  LayoutGrid,
  ListChecks,
  Settings,
  Sparkles,
} from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { CollapsedSideNav } from "@/components/shell/collapsed-side-nav";

export default function Page() {
  return (
    <PlaygroundShell
      title="Collapsed side nav"
      description="Icon-only rail variant. Used when the user wants more canvas space or on narrower windows. Each item exposes its label via aria-label and shows a Tooltip on hover. Badges float top-right. Items without an href or onClick render as inert static previews."
      breadcrumb={[{ label: "Collapsed side nav" }]}
    >
      <Section title="Default" hint="56px icon rail">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <div className="h-[560px]">
            <CollapsedSideNav
              workspaceInitials="H"
              items={[
                { id: "home", label: "Home", icon: Home, active: true },
                { id: "inbox", label: "Inbox", icon: Activity, badge: 3 },
                { id: "missions", label: "Missions", icon: ListChecks, badge: 12 },
                { id: "fleet", label: "Fleet", icon: Boxes },
                { id: "process", label: "Process inspector", icon: Cpu },
                { id: "skills", label: "Skills", icon: Sparkles },
                { id: "boards", label: "Boards", icon: LayoutGrid },
                { id: "runs", label: "Runs", icon: GitBranch },
              ]}
              footer={
                <div
                  role="presentation"
                  data-preview
                  aria-label="Settings (static preview)"
                  className="inline-grid h-9 w-9 cursor-default place-items-center rounded-md text-icon-muted"
                >
                  <Settings className="h-4 w-4" strokeWidth={1.8} />
                  <span className="sr-only">Settings (static preview)</span>
                </div>
              }
            />
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
