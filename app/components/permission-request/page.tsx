"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PermissionRequest } from "@/components/agent/permission-request";

type Decision = "pending" | "approved" | "denied" | "always";

export default function PermissionRequestPage() {
  const [decisions, setDecisions] = React.useState<Record<string, Decision>>({
    file: "pending",
    email: "pending",
    calendar: "pending",
  });

  const status = (id: string) => (
    <p className="mt-2 text-[11px] text-tertiary">
      Demo outcome:{" "}
      <span className="font-mono text-secondary">{decisions[id]}</span>
    </p>
  );

  return (
    <PlaygroundShell
      title="Permission request"
      description="The trust gate. Shows what the agent wants, why, and the exact scopes it will use — before any side effect."
      breadcrumb={[{ label: "Permission request" }]}
    >
      <Section title="Medium risk — file write">
        <PermissionRequest
          title="Write generated tests to /repo"
          rationale="The code-writer agent wants to add Vitest specs to cover the new invoice query path."
          risk="medium"
          scopes={[
            { label: "filesystem.write", detail: "/repo/src/queries/__tests__/**" },
            { label: "filesystem.read", detail: "/repo/src/queries/**" },
          ]}
          onApprove={() => setDecisions((curr) => ({ ...curr, file: "approved" }))}
          onDeny={() => setDecisions((curr) => ({ ...curr, file: "denied" }))}
          onAlwaysAllow={() => setDecisions((curr) => ({ ...curr, file: "always" }))}
          onEdit={() => setDecisions((curr) => ({ ...curr, file: "pending" }))}
        />
        {status("file")}
      </Section>

      <Section title="High risk — network + credential">
        <PermissionRequest
          title="Send dunning emails to 23 customers"
          rationale="Outgoing email reaches paying customers and cannot be recalled. Always-allow is disabled for this scope."
          risk="high"
          scopes={[
            { label: "email.send", detail: "23 recipients · mailer@example.com" },
            { label: "credentials.read", detail: "POSTMARK_TOKEN" },
          ]}
          onApprove={() => setDecisions((curr) => ({ ...curr, email: "approved" }))}
          onDeny={() => setDecisions((curr) => ({ ...curr, email: "denied" }))}
          onEdit={() => setDecisions((curr) => ({ ...curr, email: "pending" }))}
        />
        {status("email")}
      </Section>

      <Section title="Low risk — read only">
        <PermissionRequest
          title="Read calendar to pick a follow-up slot"
          rationale="Read-only access to the user's primary calendar. No data leaves this run."
          risk="low"
          scopes={[{ label: "calendar.read", detail: "primary, next 14 days" }]}
          onApprove={() => setDecisions((curr) => ({ ...curr, calendar: "approved" }))}
          onDeny={() => setDecisions((curr) => ({ ...curr, calendar: "denied" }))}
          onAlwaysAllow={() => setDecisions((curr) => ({ ...curr, calendar: "always" }))}
        />
        {status("calendar")}
      </Section>
    </PlaygroundShell>
  );
}
