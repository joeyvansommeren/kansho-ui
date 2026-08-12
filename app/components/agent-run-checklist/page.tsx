import {
  AgentRunChecklist,
  type AgentRunChecklistItem,
} from "@/components/control-plane/agent-run-checklist";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const ITEMS: AgentRunChecklistItem[] = [
  {
    id: "1",
    label: "Pull mission spec from queue",
    status: "success",
    actor: "orchestrator",
    duration: "0.4s",
    tokens: 320,
  },
  {
    id: "2",
    label: "Plan: compact audit log",
    detail: "Decide on hourly aggregation window and validate against staging schema.",
    status: "success",
    actor: "claude-opus-4-7",
    duration: "8.1s",
    tokens: 2840,
    cost: 0.04,
    children: [
      { id: "2a", label: "Read schema from staging", status: "success", actor: "postgres", duration: "0.7s" },
      { id: "2b", label: "Sketch chunk window", status: "success", actor: "claude-opus-4-7", duration: "1.4s", tokens: 380 },
    ],
  },
  {
    id: "3",
    label: "Apply compaction migration",
    detail: "Run the chunk job against staging and diff row counts.",
    status: "running",
    actor: "postgres",
    duration: "running 1m12s",
    children: [
      { id: "3a", label: "Lock target table", status: "success", actor: "postgres", duration: "0.1s" },
      { id: "3b", label: "Backfill hourly aggregates", status: "running", actor: "postgres" },
      { id: "3c", label: "Verify row deltas", status: "pending" },
    ],
  },
  {
    id: "4",
    label: "Ask operator to approve production cut-over",
    status: "needs-input",
    actor: "Avery",
  },
  {
    id: "5",
    label: "Ship diff to staging warehouse",
    status: "pending",
  },
  {
    id: "6",
    label: "Notify ops channel",
    status: "skipped",
    detail: "Skipped — channel paused during incident window.",
  },
];

const SHORT: AgentRunChecklistItem[] = [
  { id: "x", label: "Fetch credentials from vault", status: "success", duration: "0.2s" },
  { id: "y", label: "Cycle rotation key", status: "error", duration: "1.1s", detail: "Vault returned 503 after 3 retries." },
  { id: "z", label: "Notify oncall", status: "pending" },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent run checklist"
      description="Nested checklist of steps inside a run. Operator-grade timeline with status icons, sub-steps, durations, token spend, and a 'needs input' state distinct from paused."
      breadcrumb={[{ label: "Agent run checklist" }]}
    >
      <Section title="Nested run with mixed states">
        <AgentRunChecklist
          caption="R-1041 · Compact audit log payloads above 4KB"
          items={ITEMS}
        />
      </Section>

      <Section title="Compact density">
        <AgentRunChecklist caption="R-1039 · Vault rotation" density="compact" items={SHORT} />
      </Section>
    </PlaygroundShell>
  );
}
