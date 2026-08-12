"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/agent/status-pill";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { Breadcrumb, PageHeader } from "@/components/shell/page-header";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "trace", label: "Trace", count: 42 },
  { id: "tools", label: "Tools", count: 11 },
  { id: "files", label: "Files", count: 3 },
  { id: "settings", label: "Settings" },
];

export default function Page() {
  const [tab, setTab] = React.useState("overview");
  return (
    <PlaygroundShell
      title="Page header"
      description="Sits below the top nav. Carries the page title, status, meta dl, primary actions, and an optional tab strip. A tab with an href is route navigation (aria-current=&quot;page&quot;); a tab with onSelect switches the view in place (aria-current=&quot;true&quot;); a tab with neither renders as an inert static preview."
      breadcrumb={[{ label: "Page header" }]}
    >
      <Section title="Default" hint="Tabs wired as in-page view switches">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <PageHeader
            title="M-2014 · Audit log compaction"
            badge={<StatusPill status="running" />}
            subtitle="Compact the operator audit log table into hourly aggregates and ship the diff to the staging warehouse."
            meta={[
              { label: "Owner", value: "A. Operator" },
              { label: "Branch", value: "audit/m-2014" },
              { label: "Tokens", value: "182k / 250k" },
              { label: "Cost", value: "$1.92" },
            ]}
            actions={
              <>
                <Button variant="secondary" size="sm">Pause</Button>
                <Button size="sm">Open run</Button>
              </>
            }
            tabs={TABS.map((t) => ({
              ...t,
              active: tab === t.id,
              onSelect: () => setTab(t.id),
            }))}
          />
          <div className="px-6 py-4 text-[12px] text-tertiary">
            Showing <span className="font-medium text-secondary">{tab}</span>.
          </div>
        </div>
      </Section>

      <Section title="Compact" hint="Settings-style density">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <PageHeader
            title="Workspace settings"
            density="compact"
            subtitle="Quiet header for utility surfaces."
            actions={<Button variant="secondary" size="sm">Edit</Button>}
          />
        </div>
      </Section>

      <Section title="Breadcrumb-only" hint="Standalone use">
        <div className="rounded-xl border border-border-soft bg-canvas px-6 py-4">
          <Breadcrumb
            items={[
              { label: "Helix Labs", href: "/" },
              { label: "Missions", href: "/components/mission-board-card" },
              { label: "M-2014" },
            ]}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
