import {
  AgentCapabilityMatrix,
  type CapabilityMatrixColumn,
  type CapabilityMatrixRow,
} from "@/components/agent-setup/agent-capability-matrix";
import { Check, CircleSlash, Minus } from "lucide-react";
import { Legend } from "@/components/ui/legend";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const COLUMNS: CapabilityMatrixColumn[] = [
  { id: "web", label: "Web search" },
  { id: "code", label: "Code exec" },
  { id: "image", label: "Image" },
  { id: "deploy", label: "Deploy" },
  { id: "vault", label: "Vault" },
];

const ROWS: CapabilityMatrixRow[] = [
  {
    id: "m-01",
    agent: "Plan & dispatch",
    cells: { web: "available", code: "limited", image: "missing", deploy: "available", vault: "limited" },
  },
  {
    id: "m-02",
    agent: "Sandbox runner",
    cells: { web: "missing", code: "available", image: "missing", deploy: "limited", vault: "missing" },
  },
  {
    id: "m-03",
    agent: "Image annotator",
    cells: { web: "missing", code: "missing", image: "available", deploy: "missing", vault: "missing" },
  },
  {
    id: "m-04",
    agent: "Vault rotator",
    cells: { web: "missing", code: "limited", image: "missing", deploy: "missing", vault: "available" },
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent capability matrix"
      description="Agents down the rows, tools / modalities / permissions across the columns. Each cell reads available, limited, or missing — a quiet grid for comparing what a fleet can and cannot do."
      breadcrumb={[{ label: "Agent capability matrix" }]}
    >
      <Section title="Capability grid">
        <div className="flex flex-col gap-3">
          <Legend
            items={[
              {
                id: "available",
                label: "Available",
                swatch: <Check className="h-3.5 w-3.5 text-success-strong" strokeWidth={2.2} />,
              },
              {
                id: "limited",
                label: "Limited",
                swatch: <Minus className="h-3.5 w-3.5 text-warning-fg" strokeWidth={2.2} />,
              },
              {
                id: "missing",
                label: "Missing",
                swatch: <CircleSlash className="h-3.5 w-3.5 text-tertiary" strokeWidth={2.2} />,
              },
            ]}
            className="w-fit"
          />
          <AgentCapabilityMatrix columns={COLUMNS} rows={ROWS} showKey={false} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
