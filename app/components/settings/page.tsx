"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { Toggle } from "@/components/ui/toggle";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/inputs/select";
import { NumberStepper } from "@/components/inputs/number-stepper";
import { TokenInput } from "@/components/inputs/token-input";
import { SettingsRow, SettingsSection } from "@/components/surfaces/settings-row";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [auto, setAuto] = React.useState(true);
  const [retries, setRetries] = React.useState(3);
  const [region, setRegion] = React.useState("eu-west");
  const [emails, setEmails] = React.useState(["avery@example.com"]);

  return (
    <PlaygroundShell
      title="Settings row / section"
      description="Composition primitives for settings pages. SettingsSection groups related controls under a single header and rule. SettingsRow lays out label, description, optional badge, hint, and a right-side control slot."
      breadcrumb={[{ label: "Settings" }]}
    >
      <Section title="Workspace settings">
        <div className="grid gap-4">
          <SettingsSection
            title="Runtime"
            description="Defaults applied to every new run in this workspace."
            trailing={<Button variant="secondary" size="sm">Reset</Button>}
          >
            <SettingsRow
              label="Region"
              description="Where data is processed and at rest."
              badge={<Tag tone="accent">Data residency</Tag>}
              control={
                <Select
                  value={region}
                  onValueChange={setRegion}
                  options={[
                    { value: "eu-west", label: "EU (Frankfurt)" },
                    { value: "us-east", label: "US East (Virginia)" },
                    { value: "us-west", label: "US West (Oregon)" },
                  ]}
                  className="w-[220px]"
                />
              }
            />
            <SettingsRow
              label="Max retries on tool error"
              description="Hard cap on automatic retries before escalation."
              control={
                <NumberStepper
                  value={retries}
                  onChange={setRetries}
                  min={0}
                  max={10}
                />
              }
            />
            <SettingsRow
              label="Auto-resume after approval"
              description="Resume the run once a human approves a pending action."
              control={
                <Toggle
                  checked={auto}
                  onCheckedChange={setAuto}
                  aria-label="Auto-resume after approval"
                />
              }
            />
          </SettingsSection>

          <SettingsSection
            title="Notifications"
            description="Who gets paged when things go sideways."
          >
            <SettingsRow
              label="On run failure"
              description="Email these addresses when a run finishes with an error."
              control={
                <Field className="w-[320px]">
                  <TokenInput value={emails} onChange={setEmails} />
                </Field>
              }
            />
            <SettingsRow
              label="On budget cap reached"
              status="warning"
              hint="Approaching 84% of daily cap."
              description="Pause new runs once the daily token budget is hit."
              control={<Toggle checked onCheckedChange={() => undefined} aria-label="Pause on cap" />}
            />
          </SettingsSection>

          <SettingsSection
            title="Danger zone"
            description="Irreversible workspace-level actions."
          >
            <SettingsRow
              label="Rotate all secrets"
              status="danger"
              description="Invalidates every existing key for this workspace."
              hint="Active runs may fail until clients refresh."
              control={<Button variant="secondary" size="sm">Rotate</Button>}
            />
            <SettingsRow
              label="Delete workspace"
              status="danger"
              description="Permanent. Cannot be undone."
              control={<Button variant="secondary" size="sm">Delete…</Button>}
            />
          </SettingsSection>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
