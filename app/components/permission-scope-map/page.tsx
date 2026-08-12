import {
  PermissionScopeMap,
  type ScopeGroup,
} from "@/components/control-plane/permission-scope-map";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const GROUPS: ScopeGroup[] = [
  {
    id: "db-audit",
    scope: "postgres/audit.*",
    tier: "workspace",
    description: "Audit ledger tables. Read is auto-granted; writes require approval per run.",
    permissions: [
      { action: "read", mode: "auto" },
      { action: "write", mode: "ask", note: "always asks until policy promoted" },
      { action: "delete", mode: "denied" },
      { action: "index", mode: "granted" },
    ],
  },
  {
    id: "db-missions",
    scope: "postgres/missions.queue",
    tier: "project",
    description: "Mission dispatch queue. Orchestrator-only.",
    permissions: [
      { action: "read", mode: "granted" },
      { action: "write", mode: "granted" },
      { action: "delete", mode: "ask" },
    ],
  },
  {
    id: "vault",
    scope: "vault/sandbox/*",
    tier: "workspace",
    description: "Sandbox secrets. Read scoped to active mission session.",
    permissions: [
      { action: "read", mode: "auto", note: "session-scoped" },
      { action: "rotate", mode: "granted" },
      { action: "delete", mode: "denied" },
    ],
  },
  {
    id: "slack",
    scope: "slack.com/api/*",
    tier: "run",
    description: "Slack write capability for the current run only.",
    permissions: [
      { action: "post-message", mode: "granted" },
      { action: "open-im", mode: "ask" },
      { action: "channels.write", mode: "denied" },
    ],
  },
  {
    id: "voyage",
    scope: "voyage.embed",
    tier: "project",
    description: "Embedding provider. Capped at $200/mo.",
    permissions: [
      { action: "exec", mode: "inherited", note: "blocked when over cap" },
    ],
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Permission scope map"
      description="Bird's-eye view of which scopes an agent (or whole workspace) holds. Tier chip signals whether the rule was set at workspace, project, or run level."
      breadcrumb={[{ label: "Permission scope map" }]}
    >
      <Section title="Workspace map for Plan & dispatch">
        <PermissionScopeMap caption="agent.plan-and-dispatch · effective scopes" groups={GROUPS} />
      </Section>
    </PlaygroundShell>
  );
}
