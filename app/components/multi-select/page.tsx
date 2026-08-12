"use client";

import * as React from "react";
import { Field } from "@/components/ui/field";
import { MultiSelect } from "@/components/inputs/multi-select";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

const SCOPES = [
  { value: "read:runs", label: "read:runs", hint: "view all runs" },
  { value: "write:runs", label: "write:runs", hint: "start, pause, cancel" },
  { value: "read:secrets", label: "read:secrets", hint: "view secrets" },
  { value: "write:secrets", label: "write:secrets", hint: "rotate secrets" },
  { value: "read:fleet", label: "read:fleet" },
  { value: "write:fleet", label: "write:fleet" },
  { value: "admin", label: "admin" },
];

const TAGS = [
  { value: "ingest", label: "ingest" },
  { value: "billing", label: "billing" },
  { value: "audit", label: "audit" },
  { value: "ops", label: "ops" },
  { value: "data", label: "data" },
];

export default function Page() {
  const [scopes, setScopes] = React.useState(["read:runs", "write:runs", "read:fleet"]);
  const [tags, setTags] = React.useState<string[]>([]);
  return (
    <PlaygroundShell
      title="Multi-select"
      description="Multi-value selector with filtering, a compact selection summary, removable chips, and clear-all."
      breadcrumb={[{ label: "Multi-select" }]}
    >
      <Section title="Permission scopes">
        <div className="max-w-[480px]">
          <Field label="Scopes" hint="What this agent may do without escalation.">
            <MultiSelect value={scopes} onChange={setScopes} options={SCOPES} />
          </Field>
        </div>
      </Section>
      <Section title="Empty state">
        <div className="max-w-[480px]">
          <Field label="Tags">
            <MultiSelect
              value={tags}
              onChange={setTags}
              options={TAGS}
              placeholder="Attach tags…"
            />
          </Field>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
