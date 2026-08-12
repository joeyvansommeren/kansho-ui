import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { AuditLogRow } from "@/components/agent/audit-log-row";

export default function AuditLogPage() {
  return (
    <PlaygroundShell
      title="Audit log row"
      description="One event per row. Reads dense at scale; expands to reveal payload when needed. Used in the resource access ledger and the run inspector."
      breadcrumb={[{ label: "Audit log" }]}
    >
      <Section title="Mixed timeline" hint="Click any row with payload to expand">
        <div className="overflow-hidden rounded-lg border border-border-soft bg-surface">
          <AuditLogRow
            timestamp="14:02:11"
            event="run"
            actor="Avery"
            agent="research-writer"
            target="run_8f3a2c1d started"
          />
          <AuditLogRow
            timestamp="14:02:12"
            event="read"
            actor="agent"
            agent="research-writer"
            target="/projects/agent-platform/build.md"
          />
          <AuditLogRow
            timestamp="14:02:14"
            event="network"
            actor="agent"
            agent="research-writer"
            target="https://api.github.com/repos/search"
            details={
              <div>
                <span className="font-mono text-tertiary">GET</span>{" "}
                <span className="font-mono">200 OK · 1.2KB · 412ms</span>
              </div>
            }
          />
          <AuditLogRow
            timestamp="14:02:21"
            event="write"
            actor="agent"
            agent="workflow-agent"
            target="/repo/components/agent/audit-log-row.tsx"
            details={
              <div>
                Created file · 158 lines · approved under{" "}
                <span className="font-mono">filesystem:write</span>.
              </div>
            }
          />
          <AuditLogRow
            timestamp="14:02:24"
            event="approval"
            actor="Avery"
            target="filesystem:write granted to workflow-agent"
          />
          <AuditLogRow
            timestamp="14:02:31"
            event="delete"
            actor="agent"
            agent="workflow-agent"
            target="/repo/components/agent/legacy/old-tool-card.tsx"
            outcome="blocked"
            details="Blocked by policy: deletes outside /scratch require human approval."
          />
          <AuditLogRow
            timestamp="14:02:48"
            event="auth"
            actor="system"
            target="vault:read for deploy-agent"
            details="Token refreshed; expires in 12h."
          />
          <AuditLogRow
            timestamp="14:03:02"
            event="tool"
            actor="agent"
            agent="research-writer"
            target="web.fetch"
            outcome="error"
            details="HTTP 504 after 30s. Will retry up to 3 times."
          />
        </div>
      </Section>

      <Section title="Filtered view" hint="A single agent's recent writes only">
        <div className="overflow-hidden rounded-lg border border-border-soft bg-surface">
          <AuditLogRow
            timestamp="14:02:21"
            event="write"
            actor="agent"
            agent="workflow-agent"
            target="/repo/components/agent/audit-log-row.tsx"
          />
          <AuditLogRow
            timestamp="14:01:58"
            event="write"
            actor="agent"
            agent="workflow-agent"
            target="/repo/components/agent/progress-meter.tsx"
          />
          <AuditLogRow
            timestamp="14:01:30"
            event="write"
            actor="agent"
            agent="workflow-agent"
            target="/repo/components/agent/streaming-indicator.tsx"
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
