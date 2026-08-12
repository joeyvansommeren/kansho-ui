import { Section } from "@/components/playground/playground-shell";
import { DemoShell } from "@/components/playground/demo-shell";
import { MissionBoardColumn } from "@/components/control-plane/mission-board-column";
import { MissionBoardCard, type MissionBoardCardData } from "@/components/control-plane/mission-board-card";
import { MetricCard } from "@/components/surfaces/metric-card";
import { SessionRow, type SessionRowData } from "@/components/surfaces/session-row";
import { LogTable, type LogEntry } from "@/components/surfaces/log-table";

const BACKLOG: MissionBoardCardData[] = [
  { id: "msn-0088", title: "Migrate users table to UUID primary keys", objective: "Update schema and all FK references across the API", priority: "high", tags: [{ label: "database", tone: "neutral" }, { label: "migration", tone: "warning" }], status: "pending" },
  { id: "msn-0089", title: "Add OpenTelemetry tracing to auth middleware", objective: "Instrument login, token refresh, and verify paths", priority: "medium", tags: [{ label: "observability", tone: "neutral" }], status: "pending" },
  { id: "msn-0090", title: "Write load tests for the sessions endpoint", objective: "k6 script, 200 VUs, 5 min, p99 < 120ms", priority: "low", status: "pending" },
];

const IN_PROGRESS: MissionBoardCardData[] = [
  {
    id: "msn-0091",
    title: "Refactor session auth — HMAC → jose",
    objective: "Replace custom HMAC signing with jose SignJWT. Keep public API unchanged.",
    status: "running",
    priority: "high",
    agent: { name: "code-agent", model: "claude-sonnet-4-6" },
    tags: [{ label: "auth", tone: "danger" }, { label: "security", tone: "warning" }],
    progress: { done: 8, total: 14 },
    tokens: 42600,
    cost: 0.76,
    updatedAt: "2m ago",
  },
  {
    id: "msn-0092",
    title: "Generate OpenAPI spec from route handlers",
    objective: "Parse all Route Handlers and emit openapi.yaml",
    status: "running",
    priority: "medium",
    agent: { name: "docs-agent", model: "claude-haiku-4-5" },
    tags: [{ label: "docs", tone: "neutral" }],
    progress: { done: 3, total: 6 },
    cost: 0.12,
    updatedAt: "8m ago",
  },
];

const DONE: MissionBoardCardData[] = [
  { id: "msn-0085", title: "Rate-limit the /api/auth/login route", objective: "10 req/min per IP using upstash/ratelimit", status: "success", priority: "high", tags: [{ label: "security", tone: "warning" }], cost: 0.31, updatedAt: "1h ago" },
  { id: "msn-0086", title: "Add error boundary to the dashboard page", status: "success", priority: "low", cost: 0.08, updatedAt: "2h ago" },
  { id: "msn-0087", title: "Fix missing `await` in session refresh handler", status: "success", priority: "medium", cost: 0.04, updatedAt: "3h ago" },
];

const SESSIONS: SessionRowData[] = [
  { id: "sess-01", title: "msn-0091 — auth refactor", agent: "claude-sonnet-4-6", status: "running", branch: "feat/jose-session", tokens: "42.6k", cost: "$0.76", duration: "2h 14m", updatedAt: "just now" },
  { id: "sess-02", title: "msn-0092 — OpenAPI spec", agent: "claude-haiku-4-5", status: "running", branch: "feat/openapi-gen", tokens: "9.1k", cost: "$0.12", duration: "0h 34m", updatedAt: "8m ago" },
  { id: "sess-03", title: "msn-0085 — rate limiting", agent: "claude-sonnet-4-6", status: "success", branch: "feat/rate-limit", tokens: "21.4k", cost: "$0.31", duration: "1h 02m", updatedAt: "1h ago" },
  { id: "sess-04", title: "msn-0086 — error boundary", agent: "claude-haiku-4-5", status: "success", branch: "fix/error-boundary", tokens: "5.2k", cost: "$0.08", duration: "0h 18m", updatedAt: "2h ago" },
];

const LOG_ENTRIES: LogEntry[] = [
  { id: "l1", ts: "14:16:08", level: "info", source: "code-agent", message: "write_file src/auth/session.ts — 84 lines written" },
  { id: "l2", ts: "14:16:09", level: "info", source: "test-runner", message: "bun run test — 3 tests, 1 failed" },
  { id: "l3", ts: "14:16:09", level: "error", source: "test-runner", message: "verifySession: expected AuthError, received null", meta: "tests/auth.test.ts:31" },
  { id: "l4", ts: "14:15:44", level: "info", source: "orchestrator", message: "delegating fix to code-agent: propagate AuthError from catch block" },
  { id: "l5", ts: "14:14:22", level: "info", source: "code-agent", message: "write_file src/auth/secret.ts — 8 lines written" },
  { id: "l6", ts: "14:12:01", level: "warn", source: "orchestrator", message: "jose 5.3 has breaking key import changes — pinning to 5.2.1" },
  { id: "l7", ts: "14:10:18", level: "debug", source: "memory-agent", message: "storing fact: SESSION_SECRET env var name confirmed" },
];

export default function AgentOperationsBoardPage() {
  return (
    <DemoShell
      active="operations"
      breadcrumb={[{ label: "Operations" }]}
      title="Agent Operations Board"
    >
      {/* stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetricCard label="Active missions" value="2" delta={2} deltaLabel="running" />
        <MetricCard label="Completed today" value="3" hint="0 failed" />
        <MetricCard label="Total spend today" value="$1.31" deltaLabel="+$0.04/min" />
        <MetricCard label="Agents online" value="2" hint="1 idle" />
      </div>

      {/* board */}
      <Section title="Mission board">
        <div className="flex gap-3 overflow-x-auto pb-2">
          <MissionBoardColumn title="Backlog" count={3} tone="neutral" className="w-[260px] shrink-0">
            {BACKLOG.map((m) => (
              <MissionBoardCard key={m.id} mission={m} />
            ))}
          </MissionBoardColumn>

          <MissionBoardColumn title="In progress" count={2} tone="accent" description="Active agent runs" className="w-[260px] shrink-0">
            {IN_PROGRESS.map((m) => (
              <MissionBoardCard key={m.id} mission={m} />
            ))}
          </MissionBoardColumn>

          <MissionBoardColumn title="Done" count={3} tone="success" className="w-[260px] shrink-0">
            {DONE.map((m) => (
              <MissionBoardCard key={m.id} mission={m} />
            ))}
          </MissionBoardColumn>
        </div>
      </Section>

      {/* two column: sessions + log */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Section title="Sessions">
          <div className="flex flex-col gap-1">
            {SESSIONS.map((s) => (
              <SessionRow key={s.id} session={s} density="compact" />
            ))}
          </div>
        </Section>

        <Section title="Activity log">
          <LogTable entries={LOG_ENTRIES} density="compact" />
        </Section>
      </div>
    </DemoShell>
  );
}
