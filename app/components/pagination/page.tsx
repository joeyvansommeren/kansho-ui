"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import { Pagination, PaginationCompact } from "@/components/ui/pagination";

export default function PaginationPage() {
  const [a, setA] = React.useState(3);
  const [b, setB] = React.useState(14);
  const [c, setC] = React.useState(1);
  const [d, setD] = React.useState(7);

  return (
    <PlaygroundShell
      title="Pagination"
      description="Compact pagination for tables, lists, and search results. Numbered, prev/next, ellipsis, and a count-only compact variant."
      breadcrumb={[{ label: "Pagination" }]}
    >
      <Section title="Numbered with prev/next" hint="Default usage">
        <Pagination page={a} totalPages={10} onPageChange={setA} />
      </Section>

      <Section title="With ellipsis" hint="Long ranges collapse">
        <Pagination page={b} totalPages={48} onPageChange={setB} />
      </Section>

      <Section title="Disabled previous" hint="First page">
        <Pagination page={c} totalPages={10} onPageChange={setC} />
      </Section>

      <Section title="No prev/next" hint="Numbers only">
        <Pagination
          page={d}
          totalPages={12}
          onPageChange={setD}
          hidePrevNext
        />
      </Section>

      <Section title="Compact count-only" hint="Page X of Y">
        <PaginationCompact page={a} totalPages={10} onPageChange={setA} />
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Use the full Pagination when page numbers help the operator navigate.",
            "Use PaginationCompact when space is tight and only prev / next matter.",
            "Tune siblings and boundaries to control how many page numbers show.",
          ]}
          donts={[
            "Paginate a short list that fits on one screen.",
            "Use it for infinite feeds — those load on scroll.",
          ]}
          whenToUse="Bounded, page-numbered result sets like tables and search results."
          whenNotToUse="Endless streams or lists short enough to show at once."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus across page buttons and prev / next." },
            { keys: ["Enter", "Space"], action: "Go to the focused page." },
          ]}
          announces={[
            "The nav carries aria-label \"Pagination\".",
            "The current page exposes aria-current=\"page\".",
            "Prev / next buttons carry Previous page / Next page labels.",
          ]}
        />
      </Section>

      <Section title="Props" hint="Pagination + PaginationCompact">
        <PropsTable
          rows={[
            { component: "Pagination", prop: "page", type: "number", required: true, description: "Current 1-based page." },
            { component: "Pagination", prop: "totalPages", type: "number", required: true, description: "Total page count." },
            { component: "Pagination", prop: "onPageChange", type: "(page) => void", description: "Fires with the chosen page." },
            { component: "Pagination", prop: "siblings", type: "number", default: "1", description: "Page numbers shown either side of the current page." },
            { component: "Pagination", prop: "boundaries", type: "number", default: "1", description: "Boundary pages always shown at each end." },
            { component: "Pagination", prop: "hidePrevNext", type: "boolean", default: "false", description: "Hide the previous / next controls." },
            { component: "PaginationCompact", prop: "page / totalPages / onPageChange", type: "same as above", description: "Count-only prev / next variant." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
