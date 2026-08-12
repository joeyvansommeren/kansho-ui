"use client";

import { OrchestratorDelegationCard } from "@/components/control-plane/orchestrator-delegation-card";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Orchestrator delegation card"
      description="The operator-facing record of how an orchestrator broke down a mission and where it sent the work. Expandable per-step chain with status, instruction, result, and spend."
      breadcrumb={[{ label: "Orchestrator delegation card" }]}
    >
      <Section title="In-flight delegation chain">
        <OrchestratorDelegationCard
          id="OD-14"
          orchestrator={{ name: "Plan & dispatch", model: "claude-opus-4-7" }}
          mission={{ id: "M-2014", label: "Compact audit log" }}
          plan="Compact the audit log into hourly chunks in staging, verify against source row counts, and then ask the operator before cutting over to production."
          contract="No event drop. Drift threshold 0.5%. Operator approval before production write."
          startedAt="14:01"
          tokens={64000}
          cost={2.18}
          steps={[
            {
              id: "s1",
              receiver: "postgres.execute",
              instruction: "Acquire advisory lock on audit.logs",
              status: "success",
              result: "lock_id=8841 acquired in 0.1s",
              duration: "0.1s",
              tokens: 120,
            },
            {
              id: "s2",
              receiver: "agent.audit-writer",
              instruction: "Sketch hourly chunk window proposal",
              status: "success",
              result: "Window: 60m, max_payload=4096. Approved against staging schema.",
              duration: "4.2s",
              tokens: 2800,
              cost: 0.04,
            },
            {
              id: "s3",
              receiver: "postgres.execute",
              instruction: "Backfill hourly aggregates in staging",
              status: "running",
              result: "144,019 / 145,225 source rows so far",
              duration: "running 1m12s",
            },
            {
              id: "s4",
              receiver: "human.operator",
              instruction: "Approve production cut-over once drift < 0.5%",
              status: "pending",
            },
          ]}
        />
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview: Retry requires a host callback; settled steps stay actionless"
      >
        <OrchestratorDelegationCard
          id="OD-15"
          orchestrator={{ name: "Plan & dispatch", model: "claude-opus-4-7" }}
          mission={{ id: "M-2015", label: "Reindex embeddings" }}
          plan="Reindex the invoice embeddings and verify recall against the golden set."
          startedAt="15:20"
          onRetryStep={() => {}}
          steps={[
            {
              id: "e1",
              receiver: "vault.read",
              instruction: "Fetch the embedding model key",
              status: "success",
              duration: "0.2s",
            },
            {
              id: "e2",
              receiver: "agent.embedder",
              instruction: "Re-embed 4,210 invoices",
              status: "error",
              result: "Out of memory at item 4,210",
              duration: "1m 22s",
            },
          ]}
        />
      </Section>

      <Section title="Closed delegation">
        <OrchestratorDelegationCard
          id="OD-12"
          orchestrator={{ name: "Plan & dispatch", model: "claude-opus-4-7" }}
          mission={{ id: "M-2012", label: "Rotate sandbox secrets" }}
          plan="Rotate every sandbox secret older than 30 days and confirm new credentials authenticate."
          startedAt="13:31"
          tokens={18000}
          cost={0.06}
          steps={[
            { id: "a", receiver: "vault.list", instruction: "List eligible secrets", status: "success", duration: "0.4s" },
            { id: "b", receiver: "vault.rotate", instruction: "Rotate 14 secrets", status: "success", duration: "12.8s" },
            { id: "c", receiver: "vault.verify", instruction: "Authenticate against new credentials", status: "success", duration: "2.1s" },
            { id: "d", receiver: "agent.audit-writer", instruction: "Append rotation receipt to ledger", status: "success", duration: "1.8s", tokens: 720, cost: 0.02 },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
