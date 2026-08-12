"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  PermissionHistoryRow,
  type PermissionDecision,
} from "@/components/agent/permission-history-row";
import { Toaster, useToast } from "@/components/surfaces/toast";

interface LedgerRow {
  id: string;
  title: string;
  scope: string;
  decision: PermissionDecision;
  actor: { name: string; auto?: boolean };
  agent: string;
  timestamp: string;
  rationale: string;
}

const INITIAL_ROWS: LedgerRow[] = [
  {
    id: "app-write",
    title: "Write to /repo/app",
    scope: "filesystem:write",
    decision: "granted",
    actor: { name: "Avery" },
    agent: "workflow-agent",
    timestamp: "2 min ago",
    rationale: "Implementing the run details panel.",
  },
  {
    id: "gmail-send",
    title: "Send email via Gmail",
    scope: "gmail:send",
    decision: "denied",
    actor: { name: "Avery" },
    agent: "mail-agent",
    timestamp: "11 min ago",
    rationale: "Draft was unfinished; will resend after review.",
  },
  {
    id: "vault-read",
    title: "Read encrypted secrets",
    scope: "vault:read",
    decision: "always",
    actor: { name: "Avery" },
    agent: "deploy-agent",
    timestamp: "2 days ago",
    rationale: "Needed for every deploy preview.",
  },
  {
    id: "pg-read",
    title: "Query production database",
    scope: "postgres:read",
    decision: "revoked",
    actor: { name: "system", auto: true },
    agent: "lord-merton",
    timestamp: "6 hours ago",
    rationale: "Inactive for 30 days — auto-revoked by policy.",
  },
];

function LedgerDemo() {
  const { toast } = useToast();
  const [rows, setRows] = React.useState(INITIAL_ROWS);

  const revoke = (row: LedgerRow) => {
    // Live undo: revoking flips the decision to "revoked" and the toast's Undo
    // restores the exact previous decision — no dead handler.
    const previous = row.decision;
    setRows((current) =>
      current.map((r) => (r.id === row.id ? { ...r, decision: "revoked" } : r)),
    );
    toast({
      tone: "neutral",
      title: `Access revoked — ${row.title}`,
      action: {
        label: "Undo",
        onClick: () =>
          setRows((current) =>
            current.map((r) => (r.id === row.id ? { ...r, decision: previous } : r)),
          ),
      },
    });
  };

  return (
    <Section title="Recent decisions" hint="Revoke and Undo are live; View is a static-preview callback">
      <div className="flex flex-col gap-2">
        {rows.map((row) => (
          <PermissionHistoryRow
            key={row.id}
            title={row.title}
            scope={row.scope}
            decision={row.decision}
            actor={row.actor}
            agent={row.agent}
            timestamp={row.timestamp}
            rationale={row.rationale}
            onView={() => {}}
            onRevoke={
              row.decision === "granted" || row.decision === "always"
                ? () => revoke(row)
                : undefined
            }
          />
        ))}
      </div>
    </Section>
  );
}

export default function PermissionHistoryPage() {
  return (
    <Toaster>
      <PlaygroundShell
        title="Permission history row"
        description="A row in the trust ledger. Every approve/deny/revoke decision is a single line — searchable, time-stamped, and revocable later."
        breadcrumb={[{ label: "Permission history" }]}
      >
        <LedgerDemo />

        <Section
          title="Error & recovery"
          hint="Static preview: View and Re-request show host action placement without changing demo state"
        >
          <div className="flex flex-col gap-2">
            <PermissionHistoryRow
              title="Send email via Gmail"
              scope="gmail:send"
              decision="denied"
              actor={{ name: "Avery" }}
              agent="mail-agent"
              timestamp="11 min ago"
              rationale="With onReRequest — the denied row offers a way back."
              onView={() => {}}
              onReRequest={() => {}}
            />
            <PermissionHistoryRow
              title="Send email via Gmail"
              scope="gmail:send"
              decision="denied"
              actor={{ name: "Avery" }}
              agent="mail-agent"
              timestamp="11 min ago"
              rationale="Without onReRequest — only View is offered, no recovery."
              onView={() => {}}
            />
          </div>
        </Section>

        <Section title="Empty case" hint="Newly initialised agent">
          <div className="rounded-lg border border-dashed border-border-soft bg-surface-muted/30 px-4 py-8 text-center text-[12px] text-tertiary">
            No permission decisions yet for this agent.
          </div>
        </Section>
      </PlaygroundShell>
    </Toaster>
  );
}
