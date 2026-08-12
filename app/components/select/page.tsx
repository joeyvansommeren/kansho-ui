"use client";

import * as React from "react";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/inputs/select";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

const MODELS = [
  { value: "opus-4.7", label: "Opus 4.7", description: "Best reasoning · slowest" },
  { value: "sonnet-4.6", label: "Sonnet 4.6", description: "Balanced · default" },
  { value: "haiku-4.5", label: "Haiku 4.5", description: "Fast & cheap" },
  { value: "deprecated-3", label: "Sonnet 3.7", description: "Retired Q4", disabled: true },
];

const REGIONS = [
  { value: "eu-west", label: "Europe (Frankfurt)" },
  { value: "us-east", label: "US East (Virginia)" },
  { value: "us-west", label: "US West (Oregon)" },
  { value: "ap-south", label: "Asia (Singapore)" },
];

export default function Page() {
  const [model, setModel] = React.useState("sonnet-4.6");
  const [region, setRegion] = React.useState<string | undefined>();
  return (
    <PlaygroundShell
      title="Select"
      description="Single-choice dropdown. Click outside or press Escape to dismiss. Options can carry a short description and a disabled flag."
      breadcrumb={[{ label: "Select" }]}
    >
      <Section title="With description rows">
        <div className="grid max-w-[420px] gap-4">
          <Field label="Model">
            <Select value={model} onValueChange={setModel} options={MODELS} />
          </Field>
          <Field label="Region" status="warning" statusMessage="Choose to enable data residency.">
            <Select
              value={region}
              onValueChange={setRegion}
              options={REGIONS}
              placeholder="Choose a region"
            />
          </Field>
          <Field label="Locked field" status="disabled">
            <Select options={REGIONS} disabled placeholder="Managed by policy" />
          </Field>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
