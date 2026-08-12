"use client";

import * as React from "react";
import { Field } from "@/components/ui/field";
import { SearchInput } from "@/components/inputs/search-input";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [q, setQ] = React.useState("audit");
  return (
    <PlaygroundShell
      title="Search input"
      description="Compact, controllable search field with leading icon, optional shortcut hint, and a clear affordance that appears once a value is set. Includes a loading state for async queries."
      breadcrumb={[{ label: "Search input" }]}
    >
      <Section title="States">
        <div className="grid max-w-[480px] gap-4">
          <Field label="Empty"><SearchInput placeholder="Search docs…" /></Field>
          <Field label="With shortcut">
            <SearchInput placeholder="Search…" shortcutHint="⌘K" />
          </Field>
          <Field label="With value">
            <SearchInput
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onClear={() => setQ("")}
              placeholder="Search…"
            />
          </Field>
          <Field label="Loading">
            <SearchInput placeholder="Search runs…" defaultValue="audit log" loading />
          </Field>
          <Field label="Small">
            <SearchInput placeholder="Filter…" size="sm" />
          </Field>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
