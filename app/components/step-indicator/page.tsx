"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { StepIndicator } from "@/components/ui/step-indicator";
import { Button } from "@/components/ui/button";

const STEPS = [
  { id: "agents", label: "Agents" },
  { id: "project", label: "Project" },
  { id: "key", label: "Specialist key" },
  { id: "done", label: "Done" },
];

export default function Page() {
  const [index, setIndex] = React.useState(1);
  return (
    <PlaygroundShell
      title="Step indicator"
      description="Compact horizontal progress for short guided flows: numbered dots joined by connectors, done steps checked, the current step ringed with aria-current. Presentation only — the host owns navigation."
      breadcrumb={[{ label: "Step indicator" }]}
    >
      <Section title="Interactive" hint="drive it with the buttons — states derive from `current`">
        <div className="flex max-w-[560px] flex-col gap-4">
          <StepIndicator steps={STEPS} current={STEPS[index]!.id} />
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
              Back
            </Button>
            <Button size="sm" variant="primary" disabled={index === STEPS.length - 1} onClick={() => setIndex((i) => i + 1)}>
              Continue
            </Button>
          </div>
        </div>
      </Section>

      <Section title="Positions" hint="first · middle · last">
        <div className="flex max-w-[560px] flex-col gap-4">
          {["agents", "key", "done"].map((current) => (
            <StepIndicator key={current} steps={STEPS} current={current} />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
