"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  QuestionOptionsCard,
  QuestionWizard,
  type QuestionAnswer,
} from "@/components/agent/question-options-card";

const OTHER_BEHAVIOUR_OPTIONS = [
  {
    value: "inline-expand",
    label: "Inline expanding textarea",
    description:
      "Click the row, it expands in place to reveal a textarea. Submit with the same arrow/Enter.",
  },
  {
    value: "replaces-list",
    label: "Replaces option list",
    description:
      "Picking 'Other' swaps the choices for a single focused textarea view, with a back affordance.",
  },
  {
    value: "always-visible",
    label: "Always-visible inline input",
    description:
      "The textarea is rendered at the bottom permanently (like the screenshot), focusable any time.",
  },
];

const FLUID_OPTIONS = [
  { value: "motion", label: "Motion", description: "Springs that feel alive" },
  { value: "craft", label: "Craft", description: "Pixel-level polish" },
  { value: "tokens", label: "Tokens", description: "Shape and elevation systems" },
  { value: "else", label: "Something else?" },
];

function formatAnswer(answer: QuestionAnswer | "skipped" | null): string {
  if (answer === null) return "—";
  if (answer === "skipped") return "skipped";
  if (answer.type === "option") return `option "${answer.value}"`;
  if (answer.type === "other") return `other "${answer.text}"`;
  return `[${answer.values.join(", ")}]${
    answer.otherText ? ` + "${answer.otherText}"` : ""
  }`;
}

function SingleWithReadout() {
  const [answer, setAnswer] = React.useState<QuestionAnswer | "skipped" | null>(
    null,
  );
  return (
    <div className="max-w-[560px] space-y-2">
      <QuestionOptionsCard
        question="Which surface should we build next?"
        options={[
          { value: "plan", label: "Agent plan timeline", description: "The big one" },
          { value: "toast", label: "Toast system", description: "Sonner-style" },
          { value: "diff", label: "Inline diff viewer", description: "Code review surface" },
        ]}
        allowOther
        progress={{ current: 3, total: 5 }}
        onSubmit={setAnswer}
        onSkip={() => setAnswer("skipped")}
      />
      <p className="text-[12px] text-tertiary">answer: {formatAnswer(answer)}</p>
    </div>
  );
}

function MultiWithReadout() {
  const [answer, setAnswer] = React.useState<QuestionAnswer | "skipped" | null>(
    null,
  );
  return (
    <div className="max-w-[560px] space-y-2">
      <QuestionOptionsCard
        question="Which surfaces should we prioritise? (pick any)"
        multiple
        options={[
          { value: "plan", label: "Agent plan timeline", description: "The big one" },
          { value: "toast", label: "Toast system", description: "Sonner-style" },
          { value: "diff", label: "Inline diff viewer", description: "Code review surface" },
        ]}
        allowOther
        progress={{ current: 2, total: 5 }}
        onSubmit={setAnswer}
        onSkip={() => setAnswer("skipped")}
      />
      <p className="text-[12px] text-tertiary">answer: {formatAnswer(answer)}</p>
    </div>
  );
}

function WizardWithReadout() {
  // The wizard renders its own completion card; a key bump replays it.
  const [runId, setRunId] = React.useState(0);
  const [completed, setCompleted] = React.useState(false);

  return (
    <div className="max-w-[560px] space-y-2">
      <QuestionWizard
        key={runId}
        progressFormat="verbose"
        steps={[
          {
            id: "role",
            question: "What's your primary role?",
            options: [
              { value: "design", label: "Design", description: "Product / UI" },
              { value: "eng", label: "Engineering", description: "Frontend / full-stack" },
              { value: "pm", label: "Product", description: "Strategy / roadmap" },
            ],
          },
          {
            id: "focus",
            question: "What drew you to Fluid Functionalism?",
            options: FLUID_OPTIONS,
          },
          {
            id: "notes",
            question: "Anything else we should know?",
            options: [
              { value: "no", label: "Nope, that's it" },
              { value: "later", label: "I'll add it later" },
            ],
            allowOther: true,
          },
        ]}
        onComplete={() => setCompleted(true)}
      />
      {completed && (
        <button
          type="button"
          className="text-[12px] text-accent transition-colors hover:text-accent-strong"
          onClick={() => {
            setCompleted(false);
            setRunId((r) => r + 1);
          }}
        >
          Run again
        </button>
      )}
    </div>
  );
}

export default function QuestionOptionsPage() {
  return (
    <PlaygroundShell
      title="Question / options card"
      description="A clarifying-question surface the assistant uses when it needs the user to choose. Numbered, keyboard-first option rows (1–9 to select, ↑/↓ to move, Enter to submit), an optional free-text 'Other', and single or multi-step (wizard) modes."
      breadcrumb={[{ label: "Question / options" }]}
    >
      <Section title="Single — fraction progress, with 'Other'" hint="Static preview: selection is live locally, but Submit, Skip, and Close do not change page state">
        <div className="max-w-[560px]">
          <QuestionOptionsCard
            question="How should the 'Other / Describe in your own words' option behave when chosen?"
            options={OTHER_BEHAVIOUR_OPTIONS}
            allowOther
            progress={{ current: 1, total: 4 }}
            onSubmit={() => undefined}
            onSkip={() => undefined}
            onClose={() => undefined}
          />
        </div>
      </Section>

      <Section title="Single — verbose progress" hint="Static preview: selection is live locally, but Submit, Back, and Skip do not change page state">
        <div className="max-w-[560px]">
          <QuestionOptionsCard
            question="What drew you to Fluid Functionalism?"
            options={FLUID_OPTIONS}
            progress={{ current: 4, total: 8, format: "verbose" }}
            onSubmit={() => undefined}
            onBack={() => undefined}
            onSkip={() => undefined}
          />
        </div>
      </Section>

      <Section title="Single — live answer readout" hint="Select, then Next / Enter commits; type 'Other', or skip">
        <SingleWithReadout />
      </Section>

      <Section title="Multi-select" hint="Toggle several (checkboxes); Next commits">
        <MultiWithReadout />
      </Section>

      <Section title="Multi-step wizard" hint="Back / Skip / Next across 3 steps">
        <WizardWithReadout />
      </Section>
    </PlaygroundShell>
  );
}
