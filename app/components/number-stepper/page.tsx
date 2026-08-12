"use client";

import * as React from "react";
import { Field } from "@/components/ui/field";
import { NumberStepper } from "@/components/inputs/number-stepper";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [retries, setRetries] = React.useState(3);
  const [budget, setBudget] = React.useState(250);
  const [parallel, setParallel] = React.useState(4);
  return (
    <PlaygroundShell
      title="Number stepper"
      description="Tabular numeric input with affordances for nudging by step. Used for thresholds, retry counts, and budgets where typing is precise but small adjustments dominate."
      breadcrumb={[{ label: "Number stepper" }]}
    >
      <Section title="Variants">
        <div className="grid max-w-[480px] gap-4">
          <Field label="Max retries" hint="0–10">
            <NumberStepper value={retries} onChange={setRetries} min={0} max={10} />
          </Field>
          <Field label="Token budget" hint="In thousands">
            <NumberStepper
              value={budget}
              onChange={setBudget}
              min={50}
              max={1000}
              step={50}
              unit="k tokens"
            />
          </Field>
          <Field
            label="Parallel runs"
            status="warning"
            statusMessage="High parallelism can exhaust the token budget quickly."
          >
            <NumberStepper
              value={parallel}
              onChange={setParallel}
              min={1}
              max={16}
              size="sm"
              status="warning"
            />
          </Field>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
