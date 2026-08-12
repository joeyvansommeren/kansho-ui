"use client";

import * as React from "react";
import {
  MCPServerList,
  type MCPServer,
} from "@/components/control-plane/mcp-server-list";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

/* ------------------------------------------------------------------ */
/*  Fixture data                                                      */
/* ------------------------------------------------------------------ */

const MIXED: MCPServer[] = [
  {
    id: "github",
    name: "GitHub",
    transport: "stdio",
    status: "connected",
    toolCount: 12,
  },
  {
    id: "filesystem",
    name: "Filesystem",
    transport: "stdio",
    status: "connected",
    toolCount: 6,
  },
  {
    id: "slack",
    name: "Slack",
    transport: "sse",
    status: "connecting",
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    transport: "http",
    status: "error",
    toolCount: 8,
    reason: "Connection refused on port 5432",
  },
  {
    id: "sentry",
    name: "Sentry",
    transport: "http",
    status: "disabled",
    toolCount: 4,
  },
];

const ERROR_ONLY: MCPServer[] = [
  {
    id: "redis",
    name: "Redis",
    transport: "stdio",
    status: "error",
    toolCount: 3,
    reason: "AUTH failed — check credentials",
  },
];

const ALL_DISABLED: MCPServer[] = [
  {
    id: "github",
    name: "GitHub",
    transport: "stdio",
    status: "disabled",
    toolCount: 12,
  },
  {
    id: "filesystem",
    name: "Filesystem",
    transport: "stdio",
    status: "disabled",
    toolCount: 6,
  },
  {
    id: "slack",
    name: "Slack",
    transport: "sse",
    status: "disabled",
    toolCount: 5,
  },
];

const MANY: MCPServer[] = [
  { id: "github", name: "GitHub", transport: "stdio", status: "connected", toolCount: 12 },
  { id: "filesystem", name: "Filesystem", transport: "stdio", status: "connected", toolCount: 6 },
  { id: "slack", name: "Slack", transport: "sse", status: "connected", toolCount: 5 },
  { id: "postgres", name: "PostgreSQL", transport: "http", status: "connected", toolCount: 8 },
  { id: "redis", name: "Redis", transport: "stdio", status: "connected", toolCount: 3 },
  { id: "sentry", name: "Sentry", transport: "http", status: "connecting" },
  { id: "linear", name: "Linear", transport: "sse", status: "error", reason: "Token expired" },
  { id: "notion", name: "Notion", transport: "http", status: "connected", toolCount: 9 },
  { id: "jira", name: "Jira", transport: "sse", status: "disabled", toolCount: 7 },
  { id: "vercel", name: "Vercel", transport: "http", status: "connected", toolCount: 4 },
];

/* ------------------------------------------------------------------ */
/*  Interactive wrapper                                               */
/* ------------------------------------------------------------------ */

function InteractiveList({ initial }: { initial: MCPServer[] }) {
  const [servers, setServers] = React.useState(initial);

  return (
    <MCPServerList
      servers={servers}
      onAdd={() => {}}
      onToggle={(id, enabled) =>
        setServers((prev) =>
          prev.map((s) =>
            s.id === id
              ? { ...s, status: enabled ? "connected" : "disabled" }
              : s,
          ),
        )
      }
      onReconnect={() => {}}
      onEdit={() => {}}
      onRemove={(id) =>
        setServers((prev) => prev.filter((s) => s.id !== id))
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                              */
/* ------------------------------------------------------------------ */

export default function MCPServersPage() {
  return (
    <PlaygroundShell
      title="MCP Server List"
      description="Vertical list of full-width cards showing configured MCP servers. Each card is a static summary with a toggle, kebab menu, and status-driven styling. Lives in control-plane/ beside skills-management-panel."
      breadcrumb={[{ label: "MCP servers" }]}
    >
      <Section
        title="Default — mixed statuses"
        hint="connected, connecting, error, disabled · Static preview: add, reconnect, and edit require host callbacks"
      >
        <div className="max-w-[720px]">
          <InteractiveList initial={MIXED} />
        </div>
      </Section>

      <Section title="Empty" hint="No servers configured · Static preview: Add requires a host callback">
        <div className="max-w-[720px]">
          <MCPServerList servers={[]} onAdd={() => {}} />
        </div>
      </Section>

      <Section title="Loading" hint="Skeleton placeholder rows">
        <div className="max-w-[720px]">
          <MCPServerList servers={[]} loading />
        </div>
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview: Reconnect requires a host callback; removal and toggles update locally"
      >
        <div className="max-w-[720px]">
          <InteractiveList initial={ERROR_ONLY} />
        </div>
      </Section>

      <Section title="All disabled" hint="Every server toggled off · Static preview: add, reconnect, and edit require host callbacks">
        <div className="max-w-[720px]">
          <InteractiveList initial={ALL_DISABLED} />
        </div>
      </Section>

      <Section title="Many" hint="8–10 servers for density / scroll · Static preview: add, reconnect, and edit require host callbacks">
        <div className="max-w-[720px]">
          <InteractiveList initial={MANY} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
