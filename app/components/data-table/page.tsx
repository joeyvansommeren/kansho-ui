"use client";

import * as React from "react";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import { DataTable } from "@/components/surfaces/data-table";
import { cn } from "@/lib/utils";

type Run = {
  id: string;
  title: string;
  agent: string;
  status: ToolStatus;
  tokens: number;
  cost: string;
  duration: string;
  branch: string;
};

const RUNS: Run[] = [
  { id: "R-1041", title: "Audit log compaction", agent: "code-agent", status: "running", tokens: 182000, cost: "$1.92", duration: "8m 12s", branch: "audit/m-2014" },
  { id: "R-1040", title: "Renew webhook signing key", agent: "ops-agent", status: "success", tokens: 14000, cost: "$0.18", duration: "1m 04s", branch: "main" },
  { id: "R-1039", title: "Postmortem draft — INC-218", agent: "writer-agent", status: "success", tokens: 92000, cost: "$1.10", duration: "4m 33s", branch: "writes/inc-218" },
  { id: "R-1038", title: "Rotate sandbox secrets", agent: "ops-agent", status: "error", tokens: 8400, cost: "$0.11", duration: "27s", branch: "main" },
  { id: "R-1037", title: "Refresh embeddings (docs)", agent: "embed-agent", status: "paused", tokens: 220000, cost: "$2.40", duration: "12m 41s", branch: "embed/refresh" },
  { id: "R-1036", title: "Summarise weekly intake", agent: "writer-agent", status: "skipped", tokens: 0, cost: "$0.00", duration: "—", branch: "writes/weekly" },
];

export default function Page() {
  const [sort, setSort] = React.useState<{ id: string; direction: "asc" | "desc" }>({
    id: "id",
    direction: "desc",
  });
  const [selectedRunId, setSelectedRunId] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<(string | number)[]>(["R-1041"]);

  const sorted = React.useMemo(() => {
    const out = [...RUNS];
    out.sort((a, b) => {
      const av = (a as unknown as Record<string, unknown>)[sort.id];
      const bv = (b as unknown as Record<string, unknown>)[sort.id];
      if (typeof av === "number" && typeof bv === "number") {
        return sort.direction === "asc" ? av - bv : bv - av;
      }
      return sort.direction === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return out;
  }, [sort]);

  return (
    <PlaygroundShell
      title="Operator data table"
      description="General-purpose operator table. Sortable headers, typed cells, optional row click, and an empty-state row. Used for runs, fleet, secrets, audit, and other ledgers."
      breadcrumb={[{ label: "Data table" }]}
    >
      <Section title="Runs ledger">
        <DataTable<Run>
          rows={sorted}
          getRowId={(row) => row.id}
          sortBy={sort}
          onSort={(id) =>
            setSort((s) =>
              s.id === id
                ? { id, direction: s.direction === "asc" ? "desc" : "asc" }
                : { id, direction: "desc" },
            )
          }
          columns={[
            {
              id: "id",
              header: "Run",
              sortable: true,
              monospace: true,
              cell: (r) => r.id,
              width: 80,
            },
            {
              id: "title",
              header: "Title",
              sortable: true,
              cell: (r) => <span className="text-primary">{r.title}</span>,
            },
            {
              id: "agent",
              header: "Agent",
              sortable: true,
              cell: (r) => r.agent,
              width: 140,
            },
            {
              id: "status",
              header: "Status",
              cell: (r) => <StatusPill status={r.status} />,
              width: 110,
            },
            {
              id: "tokens",
              header: "Tokens",
              sortable: true,
              monospace: true,
              align: "right",
              cell: (r) => r.tokens.toLocaleString(),
              width: 100,
            },
            {
              id: "cost",
              header: "Cost",
              monospace: true,
              align: "right",
              cell: (r) => r.cost,
              width: 70,
            },
            {
              id: "duration",
              header: "Duration",
              monospace: true,
              align: "right",
              cell: (r) => r.duration,
              width: 90,
            },
            {
              id: "branch",
              header: "Branch",
              monospace: true,
              cell: (r) => r.branch,
              width: 160,
            },
          ]}
        />
      </Section>

      <Section
        title="Interactive rows"
        hint="Use full-row activation for inspect/navigation flows; keep destructive or mutating actions as explicit cell buttons"
      >
        <DataTable<Run>
          rows={RUNS.slice(0, 4)}
          getRowId={(row) => row.id}
          onRowClick={(row) => setSelectedRunId(row.id)}
          getRowLabel={(row) => `Open run ${row.id}: ${row.title}`}
          columns={[
            {
              id: "id",
              header: "Run",
              monospace: true,
              cell: (r) => r.id,
              width: 80,
            },
            {
              id: "title",
              header: "Title",
              cell: (r) => (
                <span
                  className={cn(
                    "text-primary",
                    selectedRunId === r.id && "font-medium",
                  )}
                >
                  {r.title}
                </span>
              ),
            },
            {
              id: "status",
              header: "Status",
              cell: (r) => <StatusPill status={r.status} />,
              width: 110,
            },
            {
              id: "actions",
              header: "",
              align: "right",
              width: 90,
              cell: (r) => (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    alert(`Open log for ${r.id}`);
                  }}
                  className="press-feedback rounded-md border border-border-soft bg-surface px-2 py-0.5 text-[11px] text-secondary outline-none hover:border-border-default hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  Open log
                </button>
              ),
            },
          ]}
        />
        <p
          aria-live="polite"
          className="mt-2 text-[12px] text-tertiary"
        >
          {selectedRunId
            ? `Selected: ${selectedRunId}`
            : "Click a row or focus and press Enter / Space."}
        </p>
      </Section>

      <Section title="Compact, no hover" hint="Settings-style read-only listing">
        <DataTable<{ key: string; value: string }>
          density="compact"
          hover={false}
          rows={[
            { key: "Region", value: "eu-west-1" },
            { key: "Model", value: "sonnet-4.6" },
            { key: "Concurrency", value: "8" },
            { key: "Budget cap", value: "$500 / day" },
          ]}
          columns={[
            { id: "key", header: "Setting", cell: (r) => r.key, width: 180 },
            { id: "value", header: "Value", cell: (r) => r.value, monospace: true },
          ]}
        />
      </Section>

      <Section
        title="Row selection"
        hint="Leading checkbox column; header toggles all with an indeterminate mid-state. Selection is keyed by row id, so it survives sorting."
      >
        <DataTable<Run>
          rows={sorted}
          getRowId={(row) => row.id}
          selectable
          selectedKeys={selected}
          onSelectionChange={setSelected}
          sortBy={sort}
          onSort={(id) =>
            setSort((s) =>
              s.id === id
                ? { id, direction: s.direction === "asc" ? "desc" : "asc" }
                : { id, direction: "desc" },
            )
          }
          columns={[
            { id: "id", header: "Run", sortable: true, monospace: true, cell: (r) => r.id, width: 80 },
            { id: "title", header: "Title", sortable: true, cell: (r) => <span className="text-primary">{r.title}</span> },
            { id: "status", header: "Status", cell: (r) => <StatusPill status={r.status} />, width: 110 },
            { id: "cost", header: "Cost", monospace: true, align: "right", cell: (r) => r.cost, width: 70 },
          ]}
        />
        <p aria-live="polite" className="mt-2 text-[12px] text-tertiary">
          {selected.length > 0
            ? `${selected.length} selected: ${selected.join(", ")}`
            : "Nothing selected."}
        </p>
      </Section>

      <Section title="Loading" hint="Skeleton rows matching the column count while data resolves">
        <DataTable<Run>
          rows={[]}
          loading={4}
          columns={[
            { id: "id", header: "Run", monospace: true, cell: (r) => r.id, width: 80 },
            { id: "title", header: "Title", cell: (r) => r.title },
            { id: "status", header: "Status", cell: (r) => <StatusPill status={r.status} />, width: 110 },
            { id: "cost", header: "Cost", monospace: true, align: "right", cell: (r) => r.cost, width: 70 },
          ]}
        />
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Use onRowClick for opening or navigating to a row's detail.",
            "Keep side effects in dedicated action cells (Retry, Delete, Approve).",
            "Pass getRowId so selection and sort survive re-ordering.",
          ]}
          donts={[
            "Put a mutating action on the row body alongside onRowClick.",
            "Rely on colour alone for status — the cell holds a StatusPill.",
          ]}
          whenToUse="Any tabular ledger: runs, fleet, secrets, audit trails, settings."
          whenNotToUse="Free-form cards or a single record — reach for a definition list or card instead."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus across sortable headers and interactive rows." },
            { keys: ["Enter", "Space"], action: "Activate the focused row (onRowClick) or toggle a sort header." },
          ]}
          announces={[
            "Interactive rows announce getRowLabel, not a bare 'row'.",
            "Sort direction is exposed on the header via aria-sort.",
            "The selection checkbox column carries an indeterminate mid-state.",
          ]}
          notSupported={[
            "Load-error state — surface errors above or below the table for now.",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "columns", type: "DataTableColumn<T>[]", required: true, description: "Column definitions: id, header, cell renderer, plus width / align / sortable / monospace." },
            { prop: "rows", type: "T[]", required: true, description: "Row data. Empty renders the empty state." },
            { prop: "getRowId", type: "(row, i) => string", description: "Stable key for a row; falls back to row.id / row.key / index." },
            { prop: "density", type: "'comfortable' | 'compact'", default: "'comfortable'", description: "Row height preset." },
            { prop: "hover", type: "boolean", default: "true", description: "Row hover affordance. Turn off for read-only listings." },
            { prop: "onRowClick", type: "(row) => void", description: "Makes rows interactive (focusable, Enter / Space activated)." },
            { prop: "getRowLabel", type: "(row) => string", description: "Accessible activation label folded into the interactive row's name." },
            { prop: "loading", type: "number | boolean", description: "Skeleton rows while data resolves; true renders 5." },
            { prop: "selectable", type: "boolean", default: "false", description: "Opt-in leading checkbox column; selection is keyed by row id." },
            { prop: "selectedKeys", type: "RowKey[]", description: "Controlled selection set." },
            { prop: "onSelectionChange", type: "(keys) => void", description: "Fires when the selection set changes." },
            { prop: "sortBy", type: "{ id, direction }", description: "Controlled sort state." },
            { prop: "onSort", type: "(id) => void", description: "Fires when a sortable header is activated." },
            { prop: "emptyLabel", type: "string", description: "Copy for the empty-state row." },
            { prop: "onEmptyAction", type: "() => void", description: "Optional empty-state action, paired with emptyActionLabel." },
            { prop: "footer", type: "ReactNode", description: "Content rendered below the table, inside the outer border." },
            { prop: "stickyFirstColumn", type: "boolean", default: "false", description: "Pin the first column on horizontal scroll." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
