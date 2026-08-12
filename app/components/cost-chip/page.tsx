import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { CostChip } from "@/components/agent/cost-chip";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";

export default function CostChipPage() {
  return (
    <PlaygroundShell
      title="Cost / token chip"
      description="A unit of measurement. Compact enough to slot inline next to tool calls, plan steps, or audit rows."
      breadcrumb={[{ label: "Cost chip" }]}
    >
      <Section title="Variants">
        <StateGrid
          cols={4}
          items={[
            { label: "Tokens", node: <CostChip tokens={1243} /> },
            { label: "Cost", node: <CostChip cost={0.04} /> },
            { label: "Both", node: <CostChip tokens={3120} cost={0.18} /> },
            { label: "Large", node: <CostChip tokens={48_200} cost={2.41} /> },
            { label: "Accent", node: <CostChip tokens={3120} variant="accent" /> },
            { label: "Warning (over budget)", node: <CostChip cost={5.83} variant="warning" /> },
          ]}
        />
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Pass tokens, cost, or both — the chip renders whichever is present.",
            "Use variant=\"warning\" only when a run is over its budget cap.",
          ]}
          donts={[
            "Rely on the warning colour alone — pair it with the over-budget cost value.",
            "Use it for anything but token or spend figures.",
          ]}
          whenToUse="A compact per-run or per-turn token / spend readout."
          whenNotToUse="Full cost breakdowns — use the cost-attribution ledger instead."
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "tokens", type: "number", description: "Token count; formatted with thousands separators." },
            { prop: "cost", type: "number", description: "Spend in USD; formatted as a dollar figure." },
            { prop: "variant", type: "'muted' | 'accent' | 'warning'", default: "'muted'", description: "Tint; warning signals over-budget." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
