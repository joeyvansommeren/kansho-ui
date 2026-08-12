"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { ComposeWithFooter } from "@/components/workspace/compose-with-footer";

export default function Page() {
  const [value, setValue] = React.useState("");
  return (
    <PlaygroundShell
      title="Compose with footer"
      description="The compose box (plan/model controls) plus a session/project/branch footer row with running and background-process state. Thin wrapper over the existing ComposeBox."
      breadcrumb={[{ label: "Compose with footer" }]}
    >
      <Section title="Idle">
        <ComposeWithFooter
          model="opus-4.7"
          skill="plan"
          project="agent-platform"
          branch="audit/compaction"
          value={value}
          onChange={setValue}
          state={value.length > 0 ? "typing" : "idle"}
        />
      </Section>

      <Section title="Running — with background processes">
        <ComposeWithFooter
          model="opus-4.7"
          skill="plan"
          state="streaming"
          project="agent-platform"
          branch="audit/compaction"
          running
          backgroundProcesses={2}
          value="Compacting the audit log writer…"
        />
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Show project and branch so the operator knows where the turn lands.",
            "Set running while a turn is in flight to surface the quiet indicator.",
          ]}
          donts={[
            "Duplicate the runtime panel's process detail — keep the footer to a count.",
          ]}
          whenToUse="The primary compose bar of a workspace chat, with context footer."
          whenNotToUse="A bare message input with no runtime context — use ComposeBox."
        />
      </Section>

      <Section title="Props" hint="Extends ComposeBox">
        <PropsTable
          rows={[
            { prop: "project", type: "string", description: "Project / repo label in the footer." },
            { prop: "branch", type: "string", description: "Branch label in the footer." },
            { prop: "running", type: "boolean", default: "false", description: "Show a quiet running indicator." },
            { prop: "backgroundProcesses", type: "number", description: "Count of background processes, shown when > 0." },
            { prop: "...ComposeBoxProps", type: "ComposeBox props", description: "All ComposeBox props — value, onChange, onSubmit, etc." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
