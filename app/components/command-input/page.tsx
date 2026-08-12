"use client";

import * as React from "react";
import { CommandInput } from "@/components/inputs/command-input";
import { Field } from "@/components/ui/field";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [v, setV] = React.useState("/");
  const [submitted, setSubmitted] = React.useState<string | null>(null);
  return (
    <PlaygroundShell
      title="Command / slash input"
      description="Operator surface for typing structured commands. Use CommandInput when the user is authoring text and suggestions are assistive; use Combobox when the primary goal is selecting one discrete option."
      breadcrumb={[{ label: "Command input" }]}
    >
      <Section title="With suggestions">
        <div className="grid max-w-[520px] gap-2">
          <Field
            label="Compose command"
            hint="Type / to discover commands. Use ↑/↓ to choose, ↵ to select or submit, Esc to close suggestions."
          >
            <CommandInput
              value={v}
              onValueChange={(next) => {
                setV(next);
                setSubmitted(null);
              }}
              suggestions={[
                { id: "pause", label: "pause", hint: "stop the current run" },
                { id: "branch", label: "branch", hint: "fork this session" },
                { id: "memory", label: "memory edit", hint: "open memory drawer" },
                { id: "skills", label: "skills add", hint: "attach a skill" },
                { id: "ship", label: "ship", hint: "promote run to production" },
              ]}
              onSubmit={setSubmitted}
            />
          </Field>
          {submitted && (
            <p className="rounded-md border border-border-soft bg-surface-muted px-2 py-1.5 text-[12px] text-secondary">
              Demo submit:{" "}
              <span className="font-mono text-primary">{submitted}</span>
            </p>
          )}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
