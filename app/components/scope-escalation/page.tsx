"use client";

import * as React from "react";
import { ScopeEscalationRequest } from "@/components/control-plane/scope-escalation-request";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  const [decision, setDecision] = React.useState("pending");

  return (
    <PlaygroundShell
      title="Scope escalation request"
      description="The agent asks for additional capability. The card makes the cost of the change explicit: current scope, what changes, the risk tier, and how long the grant holds."
      breadcrumb={[{ label: "Scope escalation request" }]}
    >
      <Section title="Medium-risk write request" hint="Live demo — buttons update the outcome below">
        <ScopeEscalationRequest
          id="SE-44"
          agent={{ name: "Plan & dispatch", model: "claude-opus-4-7" }}
          rationale="Needs to write the compaction migration to staging.audit_chunks to verify the row delta."
          detail="The current grant covers read on audit.logs but not write on audit.chunks. Without this, the rest of the mission can't proceed."
          risk="medium"
          requestedAt="14:14"
          ttl="30m"
          remember
          mission={{ id: "M-2014", label: "Compact audit log" }}
          scopeDelta={[
            {
              scope: "postgres/audit.chunks",
              current: ["read"],
              add: ["write", "create"],
            },
            {
              scope: "postgres/audit.logs",
              current: ["read"],
              add: ["read-bulk"],
            },
          ]}
          onApprove={() => setDecision("approved once")}
          onDeny={() => setDecision("denied")}
          onAlwaysAllow={() => setDecision("always allow")}
        />
        <p className="mt-2 text-[11px] text-tertiary">
          Demo outcome: <span className="font-mono text-secondary">{decision}</span>
        </p>
      </Section>

      <Section title="High-risk — production secret" hint="Static preview — buttons are intentionally disabled">
        <ScopeEscalationRequest
          id="SE-45"
          agent={{ name: "Vault rotator", model: "claude-haiku-4-5" }}
          rationale="Requested rotate on production-scope keys for the upcoming quarterly key rotation."
          detail="Quarterly rotation grants are typically auto-approved during the maintenance window, but this request lands 26 minutes outside the window."
          risk="high"
          requestedAt="14:16"
          ttl="15m"
          mission={{ id: "M-2020", label: "Quarterly key rotation" }}
          staticPreview
          scopeDelta={[
            {
              scope: "vault/prod/sk-*",
              current: ["read"],
              add: ["rotate"],
              remove: ["read"],
            },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
