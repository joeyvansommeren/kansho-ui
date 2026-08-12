"use client";

import * as React from "react";
import { Combobox } from "@/components/inputs/combobox";
import { Field } from "@/components/ui/field";
import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";

const SKILLS = [
  { value: "review-pr", label: "Review PR", description: "Lint, types, regression risk", group: "Code" },
  { value: "scaffold-feature", label: "Scaffold feature", description: "Routes, components, tests", group: "Code" },
  { value: "summarize-thread", label: "Summarize thread", description: "Slack or email thread to bullets", group: "Writing" },
  { value: "draft-postmortem", label: "Draft postmortem", description: "From incident timeline", group: "Writing" },
  { value: "rotate-secrets", label: "Rotate secrets", description: "Cycle all keys for a workspace", group: "Operations" },
  { value: "audit-scopes", label: "Audit scopes", description: "Check every requested permission", group: "Operations" },
];

export default function Page() {
  const [skill, setSkill] = React.useState<string | undefined>("review-pr");
  const [custom, setCustom] = React.useState<string | undefined>();
  return (
    <PlaygroundShell
      title="Combobox"
      description="Typeable, single-choice field for medium-sized option sets. Use Combobox when selecting a discrete value from known options; use CommandInput for slash-command authoring where freeform input remains primary."
      breadcrumb={[{ label: "Combobox" }]}
    >
      <Section title="Grouped options">
        <div className="max-w-[420px]">
          <Field
            label="Skill"
            description="Options can be grouped by workflow area while keeping one searchable list."
          >
            <Combobox value={skill} onValueChange={setSkill} options={SKILLS} />
          </Field>
        </div>
      </Section>

      <Section title="State matrix" hint="Closed states">
        <StateGrid
          cols={3}
          items={[
            {
              label: "Default",
              node: (
                <div className="w-full max-w-[260px]">
                  <Combobox options={SKILLS} placeholder="Select skill" />
                </div>
              ),
            },
            {
              label: "Selected",
              node: (
                <div className="w-full max-w-[260px]">
                  <Combobox options={SKILLS} value="scaffold-feature" />
                </div>
              ),
            },
            {
              label: "Disabled",
              node: (
                <div className="w-full max-w-[260px]">
                  <Combobox
                    options={SKILLS}
                    value="rotate-secrets"
                    disabled
                  />
                </div>
              ),
            },
            {
              label: "Invalid",
              node: (
                <div className="w-full max-w-[260px]">
                  <Combobox
                    options={SKILLS}
                    status="error"
                    placeholder="Pick a required skill"
                  />
                </div>
              ),
            },
            {
              label: "Loading",
              node: (
                <div className="w-full max-w-[260px]">
                  <Combobox options={[]} loading placeholder="Loading skills" />
                </div>
              ),
            },
          ]}
        />
      </Section>

      <Section title="Allow custom values" hint="Press Enter to add">
        <div className="max-w-[420px]">
          <Field label="Tag this run">
            <Combobox
              value={custom}
              onValueChange={setCustom}
              options={[
                { value: "audit", label: "audit" },
                { value: "billing", label: "billing" },
                { value: "ingest", label: "ingest" },
              ]}
              allowCustom
              placeholder="Pick a tag or type a new one"
            />
          </Field>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
