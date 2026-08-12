"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import { SessionSearch } from "@/components/workspace/session-search";

export default function Page() {
  const [value, setValue] = React.useState("");
  return (
    <PlaygroundShell
      title="Session search"
      description="The large search field anchored at the top of the launcher. A thin wrapper over SearchInput pinned to the taller size with a launcher placeholder and shortcut hint."
      breadcrumb={[{ label: "Session search" }]}
    >
      <Section title="Default">
        <div className="max-w-[520px]">
          <SessionSearch
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onClear={() => setValue("")}
          />
        </div>
      </Section>

      <Section title="Loading" hint="while fetching results">
        <div className="max-w-[520px]">
          <SessionSearch loading defaultValue="audit" />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Sit it at the top of a session launcher or list.",
            "Wire onClear so the clear control resets the query.",
          ]}
          donts={[
            "Use it for global command search — that is the command palette.",
          ]}
          whenToUse="Filtering a launcher's session list by title or id."
          whenNotToUse="Cross-app search or command execution."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus to the field, then the clear control when a value is present." },
            { keys: ["Enter", "Space"], action: "Trigger the clear control." },
          ]}
          announces={[
            "The field remains a native text input unless a consumer overrides type.",
            "The clear control carries aria-label \"Clear search\".",
          ]}
        />
      </Section>

      <Section title="Props" hint="Extends SearchInput">
        <PropsTable
          rows={[
            { prop: "loading", type: "boolean", default: "false", description: "Show a spinner in place of the search glyph." },
            { prop: "onClear", type: "() => void", description: "Fires when the clear control is activated." },
            { prop: "shortcutHint", type: "string", description: "Keyboard-hint chip rendered inside the field." },
            { prop: "status", type: "FieldStatus", description: "Validation tone forwarded to the field styling." },
            { prop: "...InputHTMLAttributes", type: "input props", description: "All native input props except size." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
