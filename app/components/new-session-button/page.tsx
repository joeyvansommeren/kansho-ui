"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { NewSessionButton } from "@/components/workspace/new-session-button";

export default function Page() {
  const [demoAction, setDemoAction] = React.useState("No action yet");

  return (
    <PlaygroundShell
      title="New session button"
      description="The new-session action aligned to the right of the launcher header. A thin wrapper over Button with a leading plus glyph."
      breadcrumb={[{ label: "New session button" }]}
    >
      <p className="text-[12px] text-secondary" role="status">
        Demo action: {demoAction}
      </p>
      <Section title="Variants">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-soft bg-surface p-6">
          <NewSessionButton onClick={() => setDemoAction("Primary requested")} />
          <NewSessionButton
            variant="secondary"
            onClick={() => setDemoAction("Secondary requested")}
          />
          <NewSessionButton
            label="New"
            onClick={() => setDemoAction("Compact requested")}
          />
          <NewSessionButton disabled />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Anchor it to the right of the launcher header.",
            "Shorten to label=\"New\" in tight headers.",
          ]}
          donts={[
            "Use it for anything other than starting a session.",
            "Drop the leading plus glyph — it carries the affordance.",
          ]}
          whenToUse="The primary create action on a session launcher or list header."
          whenNotToUse="Inline row actions or menus — use a plain Button there."
        />
      </Section>

      <Section title="Props" hint="Extends Button">
        <PropsTable
          rows={[
            { prop: "label", type: "string", default: "'New session'", description: "Button text beside the plus glyph." },
            { prop: "...ButtonProps", type: "ButtonProps", description: "All Button props except children — variant, size, disabled, onClick, etc." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
