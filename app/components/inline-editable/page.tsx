"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import { InlineEditable } from "@/components/inputs/inline-editable";

export default function Page() {
  const [title, setTitle] = React.useState("Audit log compaction");
  const [summary, setSummary] = React.useState(
    "Compact the operator audit log table into hourly aggregates and ship the diff to the staging warehouse.",
  );
  const [meta, setMeta] = React.useState("audit/m-2014");

  return (
    <PlaygroundShell
      title="Inline editable field"
      description="Click-to-edit pattern for titles, descriptions, and metadata that live in-context. Commits on Enter (or ⌘↵ for multiline) and cancels on Escape."
      breadcrumb={[{ label: "Inline editable" }]}
    >
      <Section title="Title, summary, meta">
        <div className="grid max-w-[640px] gap-2 rounded-xl border border-border-soft bg-canvas p-5">
          <InlineEditable
            value={title}
            onCommit={setTitle}
            size="lg"
            label="Mission title"
          />
          <InlineEditable
            value={meta}
            onCommit={setMeta}
            size="sm"
            label="Branch"
          />
          <InlineEditable
            value={summary}
            onCommit={setSummary}
            multiline
            label="Summary"
            placeholder="Add a summary…"
          />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Use it for edit-in-place fields like titles, names, and summaries.",
            "Pass validate to block invalid commits with an inline message.",
            "Set multiline for longer free text; commit shifts to Cmd / Ctrl + Enter.",
          ]}
          donts={[
            "Use it for a form with several fields — reach for real inputs.",
            "Discard edits silently — Escape cancels back to the last committed value.",
          ]}
          whenToUse="Lightweight, single-value edits that live inline in a row or header."
          whenNotToUse="Multi-field forms or anything needing a submit button."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: ["Enter", "Space"], action: "Enter edit mode from the display control." },
            { keys: "Enter", action: "Commit the value (single-line mode)." },
            { keys: ["Cmd", "Enter"], action: "Commit the value (multiline mode)." },
            { keys: "Escape", action: "Cancel and restore the last committed value." },
          ]}
          announces={[
            "The edit control carries an aria-label derived from label.",
            "A failed validation renders in a role=alert region.",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "value", type: "string", required: true, description: "Current committed value." },
            { prop: "onCommit", type: "(next) => void", required: true, description: "Fires with the new value on commit." },
            { prop: "placeholder", type: "string", description: "Shown when the value is empty." },
            { prop: "multiline", type: "boolean", default: "false", description: "Multiline editor; commit becomes Cmd / Ctrl + Enter." },
            { prop: "label", type: "string", description: "Accessible label folded into the edit control's name." },
            { prop: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Type-scale preset." },
            { prop: "validate", type: "(v) => string | null", description: "Return an error message to block the commit, or null to allow it." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
