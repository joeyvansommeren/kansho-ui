"use client";

import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import { RetryFailureCard } from "@/components/agent/retry-failure-card";

export default function RetryFailurePage() {
  return (
    <PlaygroundShell
      title="Retry / failure card"
      description="Communicates a failure without panic. The cause, the attempts spent, and the next actions are visible without expanding anything."
      breadcrumb={[{ label: "Retry / failure" }]}
    >
      <Section
        title="Network failure — retryable"
        hint="Static preview callbacks show the available recovery actions"
      >
        <RetryFailureCard
          title="Stripe API timed out"
          cause="Request to stripe.invoices.list timed out after 5s. The previous two attempts also timed out."
          attempt={3}
          maxAttempts={5}
          onRetry={() => undefined}
          onEscalate={() => undefined}
        />
      </Section>

      <Section title="Permission failure — needs human" hint="Static preview: Escalate does not change demo state">
        <RetryFailureCard
          title="Permission denied: postgres.write"
          cause="The current scope grants read access to invoices but not write. A scope escalation is required to mark invoices as paid."
          attempt={1}
          maxAttempts={1}
          trace={`error: permission denied for table invoices\n  at Connection.parseE (pg/lib/connection.js:614:13)\n  at Connection.parseMessage (pg/lib/connection.js:464:19)`}
          onEscalate={() => undefined}
        />
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "State the cause plainly, then offer Retry as the in-place next step.",
            "Show attempt / maxAttempts so the operator knows how many tries remain.",
            "Tuck the raw trace behind a disclosure — cause first, detail on demand.",
          ]}
          donts={[
            "Say 'sorry' or 'invalid' — name the problem and the next step.",
            "Escalate silently — offer onEscalate when retry is exhausted.",
          ]}
          whenToUse="A recoverable step failure where a retry or escalation is the next move."
          whenNotToUse="A terminal outage — use the provider-outage notice with a countdown."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus to the trace disclosure and the Retry / Escalate buttons." },
            { keys: ["Enter", "Space"], action: "Toggle the trace or activate a button." },
          ]}
          announces={[
            "The trace toggle exposes aria-expanded so its open state is announced.",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "title", type: "string", required: true, description: "What failed, in plain language." },
            { prop: "cause", type: "string", required: true, description: "Why it failed — the actionable line." },
            { prop: "attempt", type: "number", description: "Current attempt number." },
            { prop: "maxAttempts", type: "number", description: "Total attempts allowed." },
            { prop: "trace", type: "string", description: "Raw stack trace, shown behind a disclosure." },
            { prop: "onRetry", type: "() => void", description: "Renders the Retry action." },
            { prop: "onEscalate", type: "() => void", description: "Renders the Escalate action." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
