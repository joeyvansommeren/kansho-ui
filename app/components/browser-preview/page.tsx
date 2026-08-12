"use client";

import * as React from "react";
import { BrowserPreview, type ViewportSize } from "@/components/sandbox/browser-preview";
import {
  PlaygroundShell,
  Section,

} from "@/components/playground/playground-shell";

function SampleContent() {
  return (
    <div className="p-6">
      <h1 className="text-lg font-semibold text-primary">Agent Dashboard</h1>
      <p className="mt-1 text-sm text-secondary">Agent execution platform — preview</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {["Dashboard", "Sessions", "Settings", "Logs"].map((label) => (
          <div key={label} className="rounded-lg border border-border-soft bg-surface-hover px-4 py-3 text-sm text-secondary">
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BrowserPreviewPage() {
  const [viewport, setViewport] = React.useState<ViewportSize>("desktop");

  return (
    <PlaygroundShell
      title="Browser preview"
      description="Framed web preview with URL bar and viewport switcher for inspecting pages the agent is building."
      breadcrumb={[{ label: "Browser preview" }]}
    >
      <Section title="Controlled viewport switcher">
        <BrowserPreview
          url="http://localhost:3000/samples/agent-dashboard"
          pageTitle="Agent Dashboard"
          favicon="🤖"
          viewport={viewport}
          onViewportChange={setViewport}
          minContentHeight="260px"
        >
          <SampleContent />
        </BrowserPreview>
      </Section>

      <Section title="No content slot">
        <BrowserPreview
          url="http://localhost:3000"
          pageTitle="Preview"
          minContentHeight="140px"
        />
      </Section>
    </PlaygroundShell>
  );
}
