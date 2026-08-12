"use client";

import * as React from "react";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";
import { Radio, RadioField, RadioRow } from "@/components/ui/radio";

export default function RadioPage() {
  const [scope, setScope] = React.useState("read");
  const [approval, setApproval] = React.useState("manual");

  return (
    <PlaygroundShell
      title="Radio"
      description="Single-select control with labelled fields and grouped rows. Native inputs sharing a name get arrow-key navigation and single-selection for free."
      breadcrumb={[{ label: "Radio" }]}
    >
      <Section title="Base states">
        <StateGrid
          cols={4}
          items={[
            {
              label: "Unselected",
              node: <Radio name="state-unselected" aria-label="Unselected" />,
            },
            {
              label: "Selected",
              node: (
                <Radio name="state-selected" aria-label="Selected" defaultChecked />
              ),
            },
            {
              label: "Invalid",
              node: <Radio name="state-invalid" aria-label="Invalid" status="error" />,
            },
            {
              label: "Disabled",
              node: (
                <Radio
                  name="state-disabled"
                  aria-label="Disabled"
                  defaultChecked
                  disabled
                />
              ),
            },
          ]}
        />
      </Section>

      <Section title="Field with subtext">
        <div className="grid max-w-[760px] grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <RadioField
              name="access-example"
              label="Read-only access"
              description="The agent can read files but cannot make changes."
              defaultChecked
            />
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <RadioField
              name="access-example-disabled"
              label="Full access"
              description="Disabled until an owner approves elevated scope."
              disabled
            />
          </div>
        </div>
      </Section>

      <Section title="Grouped rows" hint="Single-select group">
        <fieldset className="max-w-[640px] space-y-2">
          <legend className="sr-only">Default access scope</legend>
          <RadioRow
            name="scope"
            value="read"
            checked={scope === "read"}
            onChange={() => setScope("read")}
            label="Read-only"
            description="Inspect files and runs without making changes."
            trailing="Recommended"
          />
          <RadioRow
            name="scope"
            value="write"
            checked={scope === "write"}
            onChange={() => setScope("write")}
            label="Read & write"
            description="Create patches and commit once a reviewer approves."
          />
          <RadioRow
            name="scope"
            value="admin"
            checked={scope === "admin"}
            onChange={() => setScope("admin")}
            label="Administer"
            description="Manage scopes, integrations, and signing keys."
            trailing="Sensitive"
          />
        </fieldset>
      </Section>

      <Section title="Invalid and disabled rows">
        <fieldset className="max-w-[640px] space-y-2">
          <legend className="sr-only">Approval policy</legend>
          <RadioRow
            name="approval"
            value="manual"
            checked={approval === "manual"}
            onChange={() => setApproval("manual")}
            label="Approve every action"
            description="Pauses the run for each tool call."
          />
          <RadioRow
            name="approval"
            value="auto"
            checked={approval === "auto"}
            onChange={() => setApproval("auto")}
            label="Auto-approve safe actions"
            status="error"
            message="Select this only after confirming the destination."
          />
          <RadioRow
            name="approval"
            value="none"
            label="No approvals"
            description="Disabled because this workspace requires review."
            disabled
            trailing="Locked"
          />
        </fieldset>
      </Section>
    </PlaygroundShell>
  );
}
