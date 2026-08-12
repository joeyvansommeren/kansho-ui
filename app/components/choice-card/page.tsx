"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { ChoiceCard, ChoiceCardGroup } from "@/components/ui/choice-card";

export default function ChoiceCardPage() {
  const [scope, setScope] = React.useState("read");
  const [model, setModel] = React.useState("sonnet");
  const [plan, setPlan] = React.useState("studio");

  return (
    <PlaygroundShell
      title="Choice Card"
      description="Radio-style cards with a title, optional description, and radio indicator. Use when an option needs more explanation than a plain radio."
      breadcrumb={[{ label: "Choice card" }]}
    >
      <Section title="Single select" hint="Default density">
        <ChoiceCardGroup name="scope" value={scope} onValueChange={setScope}>
          <ChoiceCard
            value="read"
            title="Read-only"
            description="The agent can browse files and view runs. No writes."
          />
          <ChoiceCard
            value="write"
            title="Workspace write"
            description="The agent can edit project files in the current workspace."
          />
          <ChoiceCard
            value="secrets"
            title="Secrets write"
            description="Includes access to deploy keys and environment variables."
          />
        </ChoiceCardGroup>
      </Section>

      <Section title="With disabled option">
        <ChoiceCardGroup name="model" value={model} onValueChange={setModel}>
          <ChoiceCard
            value="sonnet"
            title="Claude Sonnet 4.6"
            description="Default balance of speed and quality."
          />
          <ChoiceCard
            value="opus"
            title="Claude Opus 4.7"
            description="Best for complex reasoning. Slower, more expensive."
          />
          <ChoiceCard
            value="haiku"
            title="Claude Haiku 4.5"
            description="Fastest, smallest. Not available on this workspace."
            disabled
          />
        </ChoiceCardGroup>
      </Section>

      <Section title="Invalid group" hint="Validation error">
        <ChoiceCardGroup name="plan-invalid" defaultValue={undefined} invalid>
          <ChoiceCard
            value="personal"
            title="Personal"
            description="One designer. €39."
          />
          <ChoiceCard
            value="studio"
            title="Studio"
            description="Up to ten designers. €99."
          />
          <ChoiceCard
            value="agency"
            title="Agency"
            description="Unlimited seats. €299."
          />
        </ChoiceCardGroup>
        <p className="mt-2 text-[12px] text-danger-strong">
          Choose a plan to continue.
        </p>
      </Section>

      <Section title="Compact variation" hint="Tighter padding for dense settings">
        <ChoiceCardGroup name="plan" value={plan} onValueChange={setPlan}>
          <ChoiceCard
            value="personal"
            title="Personal"
            description="€39"
            compact
          />
          <ChoiceCard
            value="studio"
            title="Studio"
            description="€99"
            compact
          />
          <ChoiceCard
            value="agency"
            title="Agency"
            description="€299"
            compact
          />
        </ChoiceCardGroup>
      </Section>
    </PlaygroundShell>
  );
}
