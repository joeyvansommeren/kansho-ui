"use client";

import * as React from "react";
import {
  ResourceAccessLedger,
  ResourceAccessRow,
  type ResourceAccessEntry,
} from "@/components/control-plane/resource-access-ledger";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const ENTRIES: ResourceAccessEntry[] = [
  {
    id: "ra-1",
    ts: "14:02:11",
    agent: { name: "Plan & dispatch", initials: "PD" },
    resource: { kind: "database", label: "postgres", scope: "audit.logs" },
    action: "write",
    decision: "allowed",
    reason: "matches workspace policy ops/audit",
    policy: "ops/audit",
  },
  {
    id: "ra-2",
    ts: "14:02:09",
    agent: { name: "Audit writer", initials: "AW" },
    resource: { kind: "file", label: "docs/templates/postmortem.md" },
    action: "read",
    decision: "auto-grant",
    policy: "docs/templates",
  },
  {
    id: "ra-3",
    ts: "14:01:57",
    agent: { name: "Plan & dispatch", initials: "PD" },
    resource: { kind: "secret", label: "vault/postgres/staging" },
    action: "read",
    decision: "allowed",
    reason: "session-scoped grant · expires in 45m",
    policy: "vault/session",
  },
  {
    id: "ra-4",
    ts: "14:01:42",
    agent: { name: "Slack notifier", initials: "SN" },
    resource: { kind: "network", label: "slack.com/api/chat.postMessage" },
    action: "exec",
    decision: "denied",
    reason: "channel quiet hours · 22:00–07:00 CEST",
    policy: "slack/quiet-hours",
  },
  {
    id: "ra-5",
    ts: "14:01:31",
    agent: { name: "Vault rotator", initials: "VR" },
    resource: { kind: "credential", label: "vault/sandbox/sk-prod" },
    action: "rotate",
    decision: "allowed",
    policy: "vault/rotate-daily",
  },
  {
    id: "ra-6",
    ts: "14:01:18",
    agent: { name: "Embedder", initials: "EM" },
    resource: { kind: "scope", label: "voyage.embed" },
    action: "exec",
    decision: "blocked",
    reason: "monthly cap exceeded ($240/$200)",
    policy: "ai/budget",
  },
  {
    id: "ra-7",
    ts: "14:00:48",
    agent: { name: "Plan & dispatch", initials: "PD" },
    resource: { kind: "database", label: "postgres", scope: "missions.queue" },
    action: "read",
    decision: "revoked",
    reason: "operator revoked grant 12s ago",
    policy: "ops/queue",
  },
];

// Total events the "server" holds; the ledger below starts with a partial page.
const TOTAL_EVENTS = 12;

export default function Page() {
  const [inspected, setInspected] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("desc");
  const [pageSize, setPageSize] = React.useState(5);
  const inspectedEntry = ENTRIES.find((entry) => entry.id === inspected);

  // Times share a fixed HH:MM:SS format, so a string compare orders them.
  const sorted = React.useMemo(
    () =>
      [...ENTRIES].sort((a, b) =>
        sortDir === "asc" ? a.ts.localeCompare(b.ts) : b.ts.localeCompare(a.ts),
      ),
    [sortDir],
  );
  const page = sorted.slice(0, pageSize);

  return (
    <PlaygroundShell
      title="Resource access ledger"
      description="The audit trail for every resource an agent touches — databases, secrets, networks, files, credentials, and scopes — with the policy decision and the reason captured."
      breadcrumb={[{ label: "Resource access ledger" }]}
    >
      <Section
        title="Ledger with default filter, sort, and paging"
        hint="Decision pills filter the view, the Time header sorts, and the footer loads more"
      >
        <ResourceAccessLedger
          caption="ledger.access · last 15 minutes"
          entries={page}
          onInspect={setInspected}
          inspectedId={inspected ?? undefined}
          sortBy={{ id: "ts", direction: sortDir }}
          onSort={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
          totalCount={TOTAL_EVENTS}
          onLoadMore={() => setPageSize((n) => n + 5)}
        />
        <p className="mt-2 text-[11px] text-tertiary">
          Inspect target:{" "}
          <span className="font-mono text-secondary">
            {inspectedEntry
              ? `${inspectedEntry.id} · ${inspectedEntry.resource.label}`
              : "none"}
          </span>
        </p>
      </Section>

      <Section
        title="Narrow container reflow"
        hint="Below ~30rem the agent and decision fold onto a second line under the resource, instead of crushing the columns (Vitaly 221). Widen the panel and it returns to a single line, pixel-identical."
      >
        <div className="w-[340px] max-w-full resize-x overflow-auto">
          <ResourceAccessLedger
            caption="ledger.access · side panel"
            entries={sorted.slice(0, 4)}
            onInspect={setInspected}
            inspectedId={inspected ?? undefined}
          />
        </div>
        <p className="mt-2 text-[11px] text-tertiary">
          Drag the bottom-right handle to widen the panel and watch the rows
          re-fold.
        </p>
      </Section>

      <Section title="Empty state" hint="The column header stays visible with no rows">
        <ResourceAccessLedger
          caption="ledger.access · no events"
          entries={[]}
          toolbar={<span className="text-[11px] text-tertiary">read-only</span>}
        />
      </Section>

      <Section title="Single row">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
          <ResourceAccessRow
            entry={ENTRIES[3]}
            onInspect={setInspected}
            inspected={inspected === ENTRIES[3].id}
          />
          <ResourceAccessRow
            entry={ENTRIES[5]}
            onInspect={setInspected}
            inspected={inspected === ENTRIES[5].id}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
