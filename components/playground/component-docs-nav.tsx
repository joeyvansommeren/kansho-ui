"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchInput } from "@/components/inputs/search-input";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const GROUPS: NavGroup[] = [
  {
    title: "Foundations",
    items: [
      { label: "Alert", href: "/components/alert" },
      { label: "Atoms", href: "/components/atoms" },
      { label: "Breadcrumb", href: "/components/breadcrumb" },
      { label: "Button group", href: "/components/button-group" },
      { label: "Checkbox", href: "/components/checkbox" },
      { label: "Radio", href: "/components/radio" },
      { label: "Choice card", href: "/components/choice-card" },
      { label: "Kbd", href: "/components/kbd" },
      { label: "Pagination", href: "/components/pagination" },
      { label: "Separator", href: "/components/separator" },
      { label: "Skeleton", href: "/components/skeleton" },
      { label: "Status pill", href: "/components/status-pill" },
      { label: "Step indicator", href: "/components/step-indicator" },
      { label: "Time", href: "/components/time" },
    ],
  },
  {
    title: "Shell",
    items: [
      { label: "Side nav", href: "/components/side-nav" },
      { label: "Collapsed side nav", href: "/components/collapsed-side-nav" },
      { label: "Top nav", href: "/components/top-nav" },
      { label: "Page header", href: "/components/page-header" },
      { label: "Panel shell", href: "/components/panel-shell" },
      { label: "Command palette", href: "/components/command-palette" },
      { label: "Empty state", href: "/components/empty-state" },
      { label: "Setup check row", href: "/components/setup-check-row" },
      { label: "Window toolbar", href: "/components/window-toolbar" },
      { label: "Status bar", href: "/components/status-bar" },
    ],
  },
  {
    title: "Inputs",
    items: [
      { label: "Field wrapper", href: "/components/field" },
      { label: "Search input", href: "/components/search-input" },
      { label: "Command input", href: "/components/command-input" },
      { label: "Token input", href: "/components/token-input" },
      { label: "Password input", href: "/components/password-input" },
      { label: "Copyable field", href: "/components/copyable-field" },
      { label: "Date picker", href: "/components/date-picker" },
      { label: "Select", href: "/components/select" },
      { label: "Combobox", href: "/components/combobox" },
      { label: "Multi-select", href: "/components/multi-select" },
      { label: "Number stepper", href: "/components/number-stepper" },
      { label: "Inline editable", href: "/components/inline-editable" },
      { label: "Model picker", href: "/components/model-picker" },
    ],
  },
  {
    title: "Surfaces",
    items: [
      { label: "Cards", href: "/components/cards" },
      { label: "Status card", href: "/components/status-card" },
      { label: "Metric card", href: "/components/metric-card" },
      { label: "Data table", href: "/components/data-table" },
      { label: "Log table", href: "/components/log-table" },
      { label: "Settings", href: "/components/settings" },
      { label: "Dialog / modal", href: "/components/modal" },
      { label: "Toast", href: "/components/toast" },
      { label: "Action modals", href: "/components/action-modals" },
      { label: "Context menu", href: "/components/context-menu" },
      { label: "Dropdown menu", href: "/components/dropdown-menu" },
      { label: "Sheet", href: "/components/sheet" },
      { label: "Session list", href: "/components/session-list" },
    ],
  },
  {
    title: "Agent execution",
    items: [
      { label: "Thinking process", href: "/components/thinking-process" },
      { label: "Tool call card", href: "/components/tool-call" },
      { label: "Tool call group", href: "/components/tool-call-group" },
      { label: "Trace block", href: "/components/trace-block" },
      { label: "Plan todo", href: "/components/plan-todo" },
      { label: "Step status row", href: "/components/step-status-row" },
      { label: "Run details", href: "/components/run-details" },
      { label: "Permission request", href: "/components/permission-request" },
      { label: "Permission history", href: "/components/permission-history" },
      { label: "Audit log", href: "/components/audit-log" },
      { label: "Memory viewer", href: "/components/memory-viewer" },
      { label: "Cost chip", href: "/components/cost-chip" },
      { label: "Progress meter", href: "/components/progress-meter" },
      { label: "Long-running task", href: "/components/long-running-task" },
      { label: "Streaming indicator", href: "/components/streaming-indicator" },
      { label: "Run controls", href: "/components/run-controls" },
      { label: "Retry failure", href: "/components/retry-failure" },
      { label: "Provider outage", href: "/components/provider-outage" },
      { label: "Human approval", href: "/components/human-approval" },
      { label: "Software connect", href: "/components/software-connect" },
      { label: "Agent plan + activity", href: "/components/agent-plan-activity" },
    ],
  },
  {
    title: "Monitoring",
    items: [
      { label: "Agent monitor card", href: "/components/agent-monitor-card" },
      { label: "Activity feed", href: "/components/activity-feed" },
      { label: "Status legend", href: "/components/status-legend" },
      { label: "Agent identity chip", href: "/components/agent-identity-chip" },
    ],
  },
  {
    title: "Conversation",
    items: [
      { label: "Message bubble", href: "/components/message-bubble" },
      { label: "Message group", href: "/components/message-group" },
      { label: "Inline artifact card", href: "/components/inline-artifact-card" },
      { label: "Markdown block", href: "/components/markdown-block" },
      { label: "Code block", href: "/components/code-block" },
      { label: "Citation card", href: "/components/citation-card" },
      { label: "Inline URL pill", href: "/components/inline-url-pill" },
      { label: "Question / options", href: "/components/question-options" },
      { label: "Compose box", href: "/components/compose-box" },
      { label: "Message actions", href: "/components/message-action-toolbar" },
      { label: "Skills picker", href: "/components/skills-picker" },
    ],
  },
  {
    title: "Boards",
    items: [
      { label: "Kanban card", href: "/components/kanban-card" },
      { label: "Kanban column", href: "/components/kanban-column" },
      { label: "Kanban board", href: "/components/kanban-board" },
      { label: "Task card", href: "/components/task-card" },
    ],
  },
  {
    title: "Workflow",
    items: [
      { label: "Automation trigger row", href: "/components/automation-trigger-row" },
      { label: "Workflow canvas", href: "/components/workflow-canvas" },
      { label: "Workflow node", href: "/components/workflow-node" },
      { label: "Workflow edge", href: "/components/workflow-edge" },
      { label: "Workflow config", href: "/components/workflow-config-panel" },
    ],
  },
  {
    title: "Control plane",
    items: [
      { label: "Mission card", href: "/components/mission-board-card" },
      { label: "Mission column", href: "/components/mission-board-column" },
      { label: "Run checklist", href: "/components/agent-run-checklist" },
      { label: "Agent fleet", href: "/components/agent-fleet" },
      { label: "Process inspector", href: "/components/agent-process-inspector" },
      { label: "Communication graph", href: "/components/agent-communication-graph" },
      { label: "Message handoff", href: "/components/agent-message-handoff" },
      { label: "Access ledger", href: "/components/resource-access-ledger" },
      { label: "Scope map", href: "/components/permission-scope-map" },
      { label: "Needs input", href: "/components/stuck-needs-input" },
      { label: "Scope escalation", href: "/components/scope-escalation" },
      { label: "Token budget", href: "/components/token-budget-meter" },
      { label: "Cost attribution", href: "/components/cost-attribution" },
      { label: "Delegation", href: "/components/orchestrator-delegation" },
      { label: "Verification receipt", href: "/components/verification-receipt" },
      { label: "Branch switcher", href: "/components/session-branch-switcher" },
      { label: "Memory drawer", href: "/components/agent-memory-drawer" },
      { label: "Skills management", href: "/components/skills-management" },
      { label: "MCP servers", href: "/components/mcp-servers" },
    ],
  },
  {
    title: "Memory & Context",
    items: [
      { label: "Memory layer overview", href: "/components/memory-layer-overview" },
      { label: "Memory fact card", href: "/components/memory-fact-card" },
      { label: "Memory provenance drawer", href: "/components/memory-provenance-drawer" },
      { label: "Memory graph", href: "/components/memory-graph" },
      { label: "Memory timeline", href: "/components/memory-timeline" },
      { label: "Memory promotion queue", href: "/components/memory-promotion-queue" },
      { label: "Memory conflict resolver", href: "/components/memory-conflict-resolver" },
      { label: "Shared memory matrix", href: "/components/shared-memory-matrix" },
      { label: "Retrieved context inspector", href: "/components/retrieved-context-inspector" },
      { label: "Memory write receipt", href: "/components/memory-write-receipt" },
      { label: "Memory cleanup panel", href: "/components/memory-cleanup-panel" },
      { label: "Memory settings row", href: "/components/memory-settings-row" },
      { label: "Memory diff / rollback", href: "/components/memory-diff-rollback" },
    ],
  },
  {
    title: "Agent Setup & Teams",
    items: [
      { label: "Agent registry row", href: "/components/agent-registry-row" },
      { label: "Agent card detail", href: "/components/agent-card-detail" },
      { label: "Agent capability matrix", href: "/components/agent-capability-matrix" },
      { label: "Agent team builder", href: "/components/agent-team-builder" },
      { label: "Role & instruction editor", href: "/components/role-instruction-editor" },
      { label: "Tool assignment panel", href: "/components/tool-assignment-panel" },
      { label: "Agent linking rule", href: "/components/agent-linking-rule" },
      { label: "Handoff contract card", href: "/components/handoff-contract-card" },
      { label: "Handoff approval gate", href: "/components/handoff-approval-gate" },
      { label: "Multi-agent run group", href: "/components/multi-agent-run-group" },
      { label: "Agent communication lane", href: "/components/agent-communication-lane" },
      { label: "Agent health / capacity row", href: "/components/agent-health-row" },
      { label: "Team template card", href: "/components/team-template-card" },
      { label: "Permission boundary inspector", href: "/components/permission-boundary-inspector" },
    ],
  },
  {
    title: "Tasks, Links & Artifacts",
    items: [
      { label: "Task envelope card", href: "/components/task-envelope-card" },
      { label: "Task lifecycle row", href: "/components/task-lifecycle-row" },
      { label: "Context group header", href: "/components/context-group-header" },
      { label: "Artifact stack", href: "/components/artifact-stack" },
      { label: "Artifact preview row", href: "/components/artifact-preview-row" },
      { label: "Linked resource tray", href: "/components/linked-resource-tray" },
      { label: "Dependency graph mini", href: "/components/dependency-graph-mini" },
      { label: "Task reroute control", href: "/components/task-reroute-control" },
      { label: "Continuation token banner", href: "/components/continuation-token-banner" },
      { label: "Replay / fork checkpoint control", href: "/components/replay-fork-checkpoint-control" },
      { label: "Task proof checklist", href: "/components/task-proof-checklist" },
      { label: "Task activity receipt", href: "/components/task-activity-receipt" },
    ],
  },
  {
    title: "Agent Workspace",
    items: [
      { label: "Agent sessions sidebar", href: "/components/agent-sessions-sidebar" },
      { label: "Agent session row", href: "/components/agent-session-row" },
      { label: "Workspace chat header", href: "/components/workspace-chat-header" },
      { label: "Runtime panel tabs", href: "/components/runtime-panel-tabs" },
      { label: "Runtime process list", href: "/components/runtime-process-list" },
      { label: "Runtime files & context list", href: "/components/runtime-files-context-list" },
      { label: "Runtime terminal panel", href: "/components/runtime-terminal-panel" },
      { label: "Compose with footer", href: "/components/compose-with-footer" },
    ],
  },
  {
    title: "Session Launcher",
    items: [
      { label: "Session overview", href: "/components/session-overview" },
      { label: "Session search", href: "/components/session-search" },
      { label: "Recent session row", href: "/components/recent-session-row" },
      { label: "Session status glyph", href: "/components/session-status-glyph" },
      { label: "New session button", href: "/components/new-session-button" },
    ],
  },
  {
    title: "Sandbox",
    items: [
      { label: "File tree", href: "/components/file-tree" },
      { label: "Tab strip", href: "/components/tab-strip" },
      { label: "Code editor", href: "/components/code-editor-pane" },
      { label: "Code annotation", href: "/components/code-relevance-annotation" },
      { label: "Terminal", href: "/components/terminal" },
      { label: "Diff view", href: "/components/diff-view" },
      { label: "Browser preview", href: "/components/browser-preview" },
      { label: "Generated file", href: "/components/generated-file-card" },
      { label: "Test result", href: "/components/test-result-card" },
      { label: "Run summary", href: "/components/run-summary-card" },
    ],
  },
  {
    title: "Samples",
    items: [
      { label: "App shell", href: "/samples/app-shell" },
      { label: "Agent dashboard", href: "/samples/agent-dashboard" },
      { label: "Code agent", href: "/samples/code-agent" },
      { label: "Agent workspace", href: "/samples/agent-workspace" },
      { label: "Session overview", href: "/samples/session-overview" },
      { label: "Conversation", href: "/samples/conversational-agent" },
      { label: "Operations board", href: "/samples/agent-operations-board" },
      { label: "Workflow builder", href: "/samples/workflow-builder" },
      { label: "Settings analytics", href: "/samples/settings-analytics" },
    ],
  },
];

function normalize(value: string) {
  return value.toLowerCase().trim();
}

function filterGroups(groups: NavGroup[], query: string): NavGroup[] {
  const q = normalize(query);
  if (!q) return groups;
  const terms = q.split(/\s+/).filter(Boolean);
  return groups
    .map((group) => {
      const groupTitle = normalize(group.title);
      const groupMatches = terms.every((t) => groupTitle.includes(t));
      const items = group.items.filter((item) => {
        if (groupMatches) return true;
        const haystack = `${normalize(item.label)} ${normalize(item.href)}`;
        return terms.every((t) => haystack.includes(t));
      });
      return { ...group, items };
    })
    .filter((group) => group.items.length > 0);
}

export function ComponentDocsNav({
  className,
  storageKey = "component-docs-nav",
}: {
  className?: string;
  storageKey?: string;
}) {
  const pathname = usePathname();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [query, setQuery] = React.useState("");
  const isSearching = query.trim().length > 0;

  const filteredGroups = React.useMemo(
    () => filterGroups(GROUPS, query),
    [query],
  );

  React.useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;

    if (isSearching) {
      node.scrollTop = 0;
      return;
    }

    const savedTop = sessionStorage.getItem(storageKey);
    if (savedTop) node.scrollTop = Number(savedTop);

    function saveScroll() {
      if (!node) return;
      sessionStorage.setItem(storageKey, String(node.scrollTop));
    }

    node.addEventListener("scroll", saveScroll, { passive: true });
    return () => node.removeEventListener("scroll", saveScroll);
  }, [storageKey, isSearching]);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <SearchInput
        size="sm"
        placeholder="Search components"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onClear={() => setQuery("")}
        aria-label="Search components"
      />
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <nav aria-label="Component navigation" className="flex flex-col gap-5">
          {!isSearching && (
            <div>
              <Link
                href="/"
                className={cn(
                  "block rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                  pathname === "/"
                    ? "bg-surface text-primary"
                    : "text-secondary hover:bg-surface hover:text-primary",
                )}
              >
                Overview
              </Link>
            </div>
          )}
          {filteredGroups.length === 0 ? (
            <div className="rounded-md border border-dashed border-border-soft px-3 py-4 text-center text-[12px] text-tertiary">
              No components match
              <span className="ml-1 font-medium text-secondary">
                &ldquo;{query.trim()}&rdquo;
              </span>
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.title}>
                <div className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-tertiary">
                  {group.title}
                </div>
                <div className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "block truncate rounded-md px-2 py-1.5 text-[12px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                          active
                            ? "bg-surface text-primary"
                            : "text-secondary hover:bg-surface hover:text-primary",
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </nav>
      </div>
    </div>
  );
}
