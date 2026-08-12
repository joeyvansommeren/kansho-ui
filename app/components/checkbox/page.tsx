"use client";

import * as React from "react";
import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { DataTable, type DataTableColumn } from "@/components/surfaces/data-table";
import { Checkbox, CheckboxField, CheckboxRow } from "@/components/ui/checkbox";

type RunRow = {
  id: string;
  name: string;
  status: string;
  scope: string;
};

const RUNS: RunRow[] = [
  { id: "run-1842", name: "Audit workspace scopes", status: "Ready", scope: "Read-only" },
  { id: "run-1843", name: "Draft release notes", status: "Queued", scope: "Docs" },
  { id: "run-1844", name: "Rotate integration keys", status: "Blocked", scope: "Secrets" },
];

export default function CheckboxPage() {
  const [checked, setChecked] = React.useState<boolean | "indeterminate">(true);
  const [selectedRows, setSelectedRows] = React.useState<string[]>(["run-1842"]);

  const columns: DataTableColumn<RunRow>[] = [
    {
      id: "selected",
      header: <Checkbox aria-label="Select all runs" checked="indeterminate" />,
      width: 44,
      cell: (row) => (
        <Checkbox
          aria-label={`Select ${row.name}`}
          checked={selectedRows.includes(row.id)}
          onCheckedChange={(value) => {
            setSelectedRows((current) =>
              value
                ? [...current, row.id]
                : current.filter((id) => id !== row.id),
            );
          }}
        />
      ),
    },
    { id: "name", header: "Run", cell: (row) => row.name },
    { id: "status", header: "Status", cell: (row) => row.status },
    { id: "scope", header: "Scope", cell: (row) => row.scope },
  ];

  return (
    <PlaygroundShell
      title="Checkbox"
      description="Single checkboxes, labelled fields, grouped rows, invalid states, disabled states, and table selection."
      breadcrumb={[{ label: "Checkbox" }]}
    >
      <Section title="Base states">
        <StateGrid
          cols={5}
          items={[
            {
              label: "Unchecked",
              node: <Checkbox aria-label="Unchecked" />,
            },
            {
              label: "Checked",
              node: (
                <Checkbox
                  aria-label="Checked"
                  checked={checked === true}
                  onCheckedChange={setChecked}
                />
              ),
            },
            {
              label: "Indeterminate",
              node: <Checkbox aria-label="Partially selected" checked="indeterminate" />,
            },
            {
              label: "Invalid",
              node: <Checkbox aria-label="Invalid" status="error" />,
            },
            {
              label: "Disabled",
              node: <Checkbox aria-label="Disabled" checked disabled />,
            },
          ]}
        />
      </Section>

      <Section title="Field with subtext">
        <div className="grid max-w-[760px] grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <CheckboxField
              label="Allow agent to read repository files"
              description="Required for source-aware summaries and code references."
              defaultChecked
            />
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <CheckboxField
              label="Share generated notes with workspace"
              description="Keeps the run private until a reviewer approves it."
              disabled
            />
          </div>
        </div>
      </Section>

      <Section title="Invalid and grouped rows">
        <div className="max-w-[640px] space-y-2">
          <CheckboxRow
            label="Run code formatter"
            description="Applies the repository formatter before creating a patch."
            defaultChecked
            trailing="Recommended"
          />
          <CheckboxRow
            label="Allow network access"
            description="Required only when dependencies or remote docs must be fetched."
            status="error"
            message="Select this only after confirming the destination."
            trailing="Sensitive"
          />
          <CheckboxRow
            label="Commit changes automatically"
            description="Disabled because commits require explicit approval."
            disabled
            trailing="Locked"
          />
        </div>
      </Section>

      <Section title="Table selection" hint="Uses DataTable">
        <DataTable
          rows={RUNS}
          columns={columns}
          getRowId={(row) => row.id}
          density="compact"
          caption="Queued agent runs"
          className="max-w-[760px]"
        />
      </Section>
    </PlaygroundShell>
  );
}
