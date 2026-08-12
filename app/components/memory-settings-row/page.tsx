"use client";

import * as React from "react";
import { SettingsRow, SettingsSection } from "@/components/surfaces/settings-row";
import { Toggle } from "@/components/ui/toggle";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [settings, setSettings] = React.useState({
    retention: true,
    graphWrites: true,
    vectorSearch: true,
    isolation: false,
    pii: true,
  });

  const set = (key: keyof typeof settings) => (next: boolean) =>
    setSettings((s) => ({ ...s, [key]: next }));

  return (
    <PlaygroundShell
      title="Memory settings row"
      description="The controls a buyer exposes to govern memory — retention, graph writes, vector search, per-agent isolation, and PII redaction. Each row is one toggle with a plain-English description."
      breadcrumb={[{ label: "Memory settings row" }]}
    >
      <Section title="Memory governance">
        <div className="max-w-[520px]">
          <SettingsSection title="Memory & context">
            <SettingsRow
              label="Long-term retention"
              description="Keep approved user and organization facts permanently."
              hint="30d session"
              control={
                <Toggle
                  checked={settings.retention}
                  onCheckedChange={set("retention")}
                  aria-label="Long-term retention"
                />
              }
            />
            <SettingsRow
              label="Graph writes"
              description="Let agents add entity and relationship edges to the memory graph."
              control={
                <Toggle
                  checked={settings.graphWrites}
                  onCheckedChange={set("graphWrites")}
                  aria-label="Graph writes"
                />
              }
            />
            <SettingsRow
              label="Vector search"
              description="Use semantic similarity for retrieval, not just keyword match."
              control={
                <Toggle
                  checked={settings.vectorSearch}
                  onCheckedChange={set("vectorSearch")}
                  aria-label="Vector search"
                />
              }
            />
            <SettingsRow
              label="Per-agent isolation"
              description="Wall off each agent's private memory from the rest of the crew."
              hint="recommended"
              control={
                <Toggle
                  checked={settings.isolation}
                  onCheckedChange={set("isolation")}
                  aria-label="Per-agent isolation"
                />
              }
            />
            <SettingsRow
              label="PII redaction"
              description="Strip emails, phone numbers, and tokens before anything is stored."
              control={
                <Toggle
                  checked={settings.pii}
                  onCheckedChange={set("pii")}
                  aria-label="PII redaction"
                />
              }
            />
          </SettingsSection>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
