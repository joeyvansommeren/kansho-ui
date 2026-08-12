"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { HumanApprovalCard } from "@/components/agent/human-approval-card";

type ApprovalState = "pending" | "approved" | "denied" | "reviewing";

export default function HumanApprovalPage() {
  const [states, setStates] = React.useState<Record<string, ApprovalState>>({
    migration: "pending",
    email: "pending",
    memory: "pending",
  });

  const status = (id: string) => (
    <p className="mt-2 text-[11px] text-tertiary">
      Demo outcome: <span className="font-mono text-secondary">{states[id]}</span>
    </p>
  );

  return (
    <PlaygroundShell
      title="Human approval card"
      description="A single pending action waiting on a human. Designed to be stackable in an approval queue without losing the per-card detail."
      breadcrumb={[{ label: "Human approval" }]}
    >
      <Section title="High urgency — destructive write">
        <HumanApprovalCard
          agent={{ name: "code-writer", initials: "CW" }}
          action="Apply migration 0042_drop_legacy_users"
          summary="Drops the legacy users table after data was migrated to users_v2. This is irreversible without a restore from backup."
          urgency="high"
          waitingFor="2m"
          diffLines={{ added: 12, removed: 184 }}
          onApprove={() => setStates((curr) => ({ ...curr, migration: "approved" }))}
          onDeny={() => setStates((curr) => ({ ...curr, migration: "denied" }))}
          onReview={() => setStates((curr) => ({ ...curr, migration: "reviewing" }))}
        />
        {status("migration")}
      </Section>

      <Section title="Medium urgency — outbound email">
        <HumanApprovalCard
          agent={{ name: "billing-collector" }}
          action="Send 23 dunning emails"
          summary="Each email links to a signed payment page. Send window is the next 60 minutes."
          urgency="medium"
          waitingFor="14s"
          onApprove={() => setStates((curr) => ({ ...curr, email: "approved" }))}
          onDeny={() => setStates((curr) => ({ ...curr, email: "denied" }))}
          onReview={() => setStates((curr) => ({ ...curr, email: "reviewing" }))}
        />
        {status("email")}
      </Section>

      <Section title="Low urgency — internal note">
        <HumanApprovalCard
          agent={{ name: "researcher", initials: "RS" }}
          action="Save 4 new facts to persistent memory"
          summary="Findings from the customer-call transcript. Editable later in the memory viewer."
          urgency="low"
          waitingFor="2h 14m"
          onApprove={() => setStates((curr) => ({ ...curr, memory: "approved" }))}
          onDeny={() => setStates((curr) => ({ ...curr, memory: "denied" }))}
        />
        {status("memory")}
      </Section>
    </PlaygroundShell>
  );
}
