"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shell/empty-state";
import { PanelShell } from "@/components/shell/panel-shell";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

/** A quiet placeholder card so the demo body reads like a real destination view. */
function DemoCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-border-soft bg-surface px-4 py-3">
      <div className="text-[13px] font-medium text-primary">{title}</div>
      <p className="mt-0.5 text-[12px] text-secondary">{body}</p>
    </div>
  );
}

const RefreshAction = (
  <Button variant="secondary" size="sm">
    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.8} />
    Refresh
  </Button>
);

export default function Page() {
  return (
    <PlaygroundShell
      title="Panel shell"
      description="The scaffold every destination view (Activity, Analytics, Git, Replay, …) sits inside. A sticky header carries the back affordance, title, an optional quiet meta slot, and an actions slot; the body flows in a centered, max-width content column with consistent padding."
      breadcrumb={[{ label: "Panel shell" }]}
    >
      <Section title="Default" hint="Back affordance + title + a trailing action">
        <div className="h-[360px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <PanelShell
            title="Activity"
            backLabel="Back to session"
            onBack={() => {}}
            actions={RefreshAction}
          >
            <ul className="flex flex-col gap-2">
              <DemoCard title="Add login form" body="claude · alpha · started 10:00" />
              <DemoCard title="Fix flaky test" body="writer-agent · beta · started 10:05" />
              <DemoCard title="Refactor the sum module" body="claude · alpha · started 09:40" />
            </ul>
          </PanelShell>
        </div>
      </Section>

      <Section title="With meta" hint="A quiet freshness / count slot beside the title">
        <div className="h-[280px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <PanelShell
            title="Analytics"
            backLabel="Back to session"
            onBack={() => {}}
            meta="as of 14:32 UTC"
            actions={RefreshAction}
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {["Agents", "Runs", "Success rate", "Fleet cost"].map((label) => (
                <div
                  key={label}
                  className="rounded-lg border border-border-soft bg-surface px-3 py-2"
                >
                  <div className="text-[11px] text-secondary">{label}</div>
                  <div className="mt-0.5 text-[18px] font-semibold tabular-nums text-primary">
                    —
                  </div>
                </div>
              ))}
            </div>
          </PanelShell>
        </div>
      </Section>

      <Section title="Empty body" hint="Rootless panel (no back) framing an empty state">
        <div className="h-[320px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <PanelShell title="Approvals" actions={RefreshAction}>
            <div className="flex flex-1 items-center justify-center">
              <EmptyState
                title="Nothing waiting"
                description="No run is paused on a gate right now. Approvals from across the fleet land here the moment an agent needs a decision."
                tone="success"
              />
            </div>
          </PanelShell>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
