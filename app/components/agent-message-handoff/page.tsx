import { AgentMessageHandoffCard } from "@/components/control-plane/agent-message-handoff-card";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent message handoff card"
      description="A single message passed between agents (or between an agent and a human). Carries the contract, criteria, and attachments so the receiver has everything needed to act."
      breadcrumb={[{ label: "Agent message handoff card" }]}
    >
      <Section title="Delegation">
        <AgentMessageHandoffCard
          id="H-204"
          kind="delegate"
          from={{ name: "Plan & dispatch", role: "orchestrator", tone: "accent" }}
          to={{ name: "Audit writer", role: "writer", tone: "badge" }}
          mission={{ id: "M-2013", label: "Postmortem draft — INC-218" }}
          objective="Draft the operator-facing postmortem for INC-218 by 15:00."
          message="Pull the migration timeline from the audit ledger and the slack thread #incident-218. Aim for 500–800 words. Use the postmortem template under docs/templates/postmortem.md. Don't speculate — flag anything unverified inline."
          criteria={[
            "Includes root cause section sourced from ledger entries.",
            "Lists the three operator decisions made during the incident.",
            "Action items have an owner and a due date.",
          ]}
          attachments={[
            { label: "ledger/INC-218.json" },
            { label: "slack/incident-218.txt" },
          ]}
          timestamp="14:02"
          tokens={3200}
          cost={0.08}
        />
      </Section>

      <Section title="Escalation to human">
        <AgentMessageHandoffCard
          id="H-205"
          kind="escalate"
          from={{ name: "Plan & dispatch", role: "orchestrator", tone: "accent" }}
          to={{ name: "Avery", role: "operator", tone: "avatar", human: true }}
          mission={{ id: "M-2014", label: "Compact audit log" }}
          message="The staging row delta exceeds the 0.5% drift threshold (0.83% observed). I'm pausing before the production cut-over and would like your call before proceeding."
          timestamp="14:14"
        />
      </Section>

      <Section title="Completion notice">
        <AgentMessageHandoffCard
          id="H-206"
          kind="complete"
          from={{ name: "Vault rotator", role: "secops", tone: "accent" }}
          to={{ name: "Plan & dispatch", role: "orchestrator", tone: "accent" }}
          mission={{ id: "M-2012", label: "Rotate sandbox secrets" }}
          message="All 14 sandbox secrets rotated and verified against the ledger. Old credentials revoked 60s after the new ones validated."
          attachments={[{ label: "ledger/rotation-2026-05-21.json" }]}
          timestamp="13:48"
          tokens={920}
          cost={0.02}
        />
      </Section>
    </PlaygroundShell>
  );
}
