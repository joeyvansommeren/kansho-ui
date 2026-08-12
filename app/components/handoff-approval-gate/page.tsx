"use client";

import * as React from "react";
import {
  HandoffApprovalGate,
  type GateAction,
} from "@/components/agent-setup/handoff-approval-gate";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import type { HandoffState } from "@/components/agent-setup/setup-states";

const ACTION_TO_STATE: Record<GateAction, HandoffState> = {
  approve: "accepted",
  deny: "rejected",
  "edit-scope": "accepted",
  reroute: "rerouted",
};

export default function Page() {
  const [decision, setDecision] = React.useState<HandoffState | undefined>(undefined);

  return (
    <PlaygroundShell
      title="Handoff approval gate"
      description="A human gate before a handoff begins. The operator can approve, deny, edit the scope, or reroute. Action buttons are always visible — not hover-only — so the decision is reachable; once resolved the gate shows the outcome."
      breadcrumb={[{ label: "Handoff approval gate" }]}
    >
      <Section title="Awaiting decision" hint="Pick an action to resolve the gate">
        <div className="flex max-w-[480px] flex-col gap-3">
          <HandoffApprovalGate
            id="HG-512"
            source="Plan & dispatch"
            target="Sandbox runner"
            summary="Run the migration script against the staging database and capture the row delta."
            scope={["db:staging:write", "fs:read", "net:none"]}
            decision={decision}
            onAction={(a) => setDecision(ACTION_TO_STATE[a])}
          />
          {decision && (
            <button
              type="button"
              onClick={() => setDecision(undefined)}
              className="w-fit text-[11px] font-medium text-accent hover:underline"
            >
              Reset gate
            </button>
          )}
        </div>
      </Section>

      <Section title="Already resolved">
        <div className="flex max-w-[480px] flex-col gap-3">
          <HandoffApprovalGate
            id="HG-509"
            source="Plan & dispatch"
            target="Vault rotator"
            summary="Rotate the sandbox secrets and revoke the previous credentials after validation."
            scope={["vault:sandbox/*", "audit:write"]}
            decision="accepted"
          />
          <HandoffApprovalGate
            id="HG-508"
            source="Plan & dispatch"
            target="Legacy summariser"
            summary="Summarise the 40-page compliance PDF into a one-page brief."
            scope={["fs:read"]}
            decision="rejected"
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
