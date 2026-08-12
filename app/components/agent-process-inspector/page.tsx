"use client";

import {
  AgentProcessInspector,
  type ProcessFrame,
} from "@/components/control-plane/agent-process-inspector";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const STACK: ProcessFrame[] = [
  { id: "f1", label: "postgres.execute()", kind: "tool:sql", status: "running", duration: "1m12s", depth: 4 },
  { id: "f2", label: "apply_chunk_window()", kind: "fn", status: "running", duration: "1m13s", depth: 3 },
  { id: "f3", label: "compact_audit_logs()", kind: "fn", status: "running", duration: "1m20s", depth: 2 },
  { id: "f4", label: "agent.plan", kind: "agent", status: "running", duration: "8m04s", depth: 1 },
  { id: "f5", label: "mission.handle(M-2014)", kind: "mission", status: "running", duration: "11m48s", depth: 0 },
];

const RECENT = [
  { ts: "14:02:11", level: "info" as const, message: "Acquired advisory lock on audit.logs" },
  { ts: "14:02:09", level: "info" as const, message: "Backfill window opened — 2026-04-01..2026-05-01" },
  { ts: "14:02:04", level: "warn" as const, message: "Slow query on staging.audit_chunks (1.4s)" },
  { ts: "14:01:55", level: "info" as const, message: "Plan accepted by operator policy" },
  { ts: "14:01:32", level: "info" as const, message: "Tool postgres.execute requested" },
  { ts: "14:01:30", level: "info" as const, message: "Memory hit: prior compaction shape" },
];

const IDLE_STACK: ProcessFrame[] = [
  { id: "i1", label: "idle.tick()", kind: "agent", status: "success", duration: "—", depth: 0 },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent process inspector"
      description="Operating-system-style view of a single agent process. Shows the active call stack, CPU/memory/file-descriptor counts, a recent event tail, and total spend."
      breadcrumb={[{ label: "Agent process inspector" }]}
    >
      <Section title="Live process — running mission" hint="Static preview: process actions require host callbacks and do not run here">
        <AgentProcessInspector
          pid="01H9X"
          agent={{ name: "Plan & dispatch", model: "claude-opus-4-7" }}
          status="running"
          hostname="orchestrator-01"
          startedAt="14:01:30"
          uptime="11m 48s"
          cpuPct={0.62}
          memUsed={342}
          memMax={512}
          netIn="14.2 KB/s"
          netOut="3.1 KB/s"
          openFiles={18}
          stack={STACK}
          recent={RECENT}
          tokens={412000}
          cost={9.84}
        />
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview: Restart, Escalate, and two-click Kill require host callbacks"
      >
        <div className="flex flex-col gap-4">
          <AgentProcessInspector
            pid="01H9Z"
            agent={{ name: "Sandbox runner", model: "claude-sonnet-4-6" }}
            status="error"
            hostname="agent-pool-04"
            uptime="0m 12s"
            cpuPct={0.02}
            memUsed={12}
            memMax={256}
            openFiles={2}
            stack={IDLE_STACK}
            recent={[
              { ts: "14:04:01", level: "error", message: "OOM killed at item 4,210" },
            ]}
            onRestart={() => {}}
            onEscalate={() => {}}
            onKill={() => {}}
          />
          <AgentProcessInspector
            pid="01H9Z"
            agent={{ name: "Sandbox runner", model: "claude-sonnet-4-6" }}
            status="error"
            hostname="agent-pool-04"
            uptime="0m 12s"
            openFiles={2}
            stack={IDLE_STACK}
            recent={[
              { ts: "14:04:01", level: "error", message: "OOM killed at item 4,210" },
            ]}
          />
        </div>
      </Section>

      <Section title="Idle process — between missions" hint="Static preview: process actions require host callbacks and do not run here">
        <AgentProcessInspector
          pid="01H8Q"
          agent={{ name: "Audit writer", model: "claude-sonnet-4-6" }}
          status="pending"
          hostname="agent-pool-04"
          startedAt="2026-05-08 09:12"
          uptime="14d 11h"
          cpuPct={0.04}
          memUsed={48}
          memMax={256}
          openFiles={3}
          stack={IDLE_STACK}
          recent={[
            { ts: "13:48:02", level: "info", message: "Released mission M-2013 — awaiting operator" },
          ]}
          tokens={88000}
          cost={1.32}
        />
      </Section>
    </PlaygroundShell>
  );
}
