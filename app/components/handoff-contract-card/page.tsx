import { HandoffContractCard } from "@/components/agent-setup/handoff-contract-card";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";
import { StatusPill } from "@/components/agent/status-pill";
import {
  HANDOFF_META,
  type HandoffState,
} from "@/components/agent-setup/setup-states";

const STATES: HandoffState[] = ["pending", "accepted", "rejected", "rerouted", "expired"];

export default function Page() {
  return (
    <PlaygroundShell
      title="Handoff contract card"
      description="The contract behind a handoff: who is asking whom to do what, what comes back, by when, and how it is proven. The state pill tracks where the handoff stands."
      breadcrumb={[{ label: "Handoff contract card" }]}
    >
      <Section title="Handoff states">
        <StateGrid
          cols={5}
          items={STATES.map((s) => ({
            label: s,
            node: (
              <StatusPill
                status={HANDOFF_META[s].pill}
                label={HANDOFF_META[s].label}
              />
            ),
          }))}
        />
      </Section>

      <Section title="Pending contract">
        <div className="max-w-[480px]">
          <HandoffContractCard
            id="HC-310"
            state="pending"
            source={{ name: "Plan & dispatch", role: "orchestrator" }}
            target={{ name: "Audit writer", role: "writer" }}
            taskSummary="Draft the operator-facing postmortem for INC-218 from the audit ledger and incident thread."
            expectedArtifact="postmortem-INC-218.md (500–800 words)"
            deadline="Today, 15:00"
            proofRequirement="Reviewed diff + root-cause section sourced from ledger entries"
          />
        </div>
      </Section>

      <Section title="Accepted — escalation to human">
        <div className="max-w-[480px]">
          <HandoffContractCard
            id="HC-311"
            state="accepted"
            source={{ name: "Plan & dispatch", role: "orchestrator" }}
            target={{ name: "Avery", role: "operator", human: true }}
            taskSummary="Approve the production cut-over now that staging drift is within threshold."
            expectedArtifact="Signed approval receipt"
            deadline="Before 16:00"
            proofRequirement="Explicit user approval"
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
