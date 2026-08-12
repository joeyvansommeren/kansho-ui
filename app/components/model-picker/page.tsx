"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { ModelPicker, type ModelPickerOption } from "@/components/inputs/model-picker";

const MODELS: ModelPickerOption[] = [
  {
    id: "opus",
    label: "Claude Opus 4.8",
    provider: "anthropic",
    effort: "High",
    pricingHint: "$5 / $25 per MTok",
  },
  {
    id: "sonnet",
    label: "Claude Sonnet 4.6",
    provider: "anthropic",
    pricingHint: "$3 / $15 per MTok",
  },
  {
    id: "haiku",
    label: "Claude Haiku 4.5",
    provider: "anthropic",
    pricingHint: "$1 / $5 per MTok",
  },
];

const WITH_SPECIALIST: ModelPickerOption[] = [
  ...MODELS,
  {
    id: "gpt",
    label: "GPT-5.5",
    provider: "openai",
    effort: "xHigh",
    group: "Specialist",
    tag: "limited budget",
    pricingHint: "$8 / $40 per MTok",
  },
  {
    id: "gpt-mini",
    label: "GPT-5.5 mini",
    provider: "openai",
    group: "Specialist",
    tag: "limited budget",
    disabled: true,
    disabledReason: "Available when the GPT-5.5 provider lands (C1)",
  },
];

export default function Page() {
  const [chat, setChat] = React.useState("opus");
  const [specialist, setSpecialist] = React.useState("opus");

  return (
    <PlaygroundShell
      title="Model picker"
      description="One dropdown for every model menu in the app. Each row carries a provider glyph, a label, an optional effort suffix, and a right-aligned price hint. Options can be grouped with a heading and a budget tag, and disabled with a hover reason."
      breadcrumb={[{ label: "Model picker" }]}
    >
      <Section title="Default" hint="Three Claude models with pricing hints">
        <div className="inline-flex rounded-lg border border-border-soft bg-surface p-3">
          <ModelPicker options={MODELS} value={chat} onChange={setChat} />
        </div>
      </Section>

      <Section
        title="Grouped + disabled"
        hint="A Specialist group with a budget tag and an unavailable model"
      >
        <div className="inline-flex rounded-lg border border-border-soft bg-surface p-3">
          <ModelPicker
            options={WITH_SPECIALIST}
            value={specialist}
            onChange={setSpecialist}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
