/**
 * Public documentation and install-closure classification.
 *
 * COMPONENTS.md remains the canonical 219-row catalogue. This typed manifest
 * records only the facts that cannot be derived safely from that inventory:
 * grouped documentation owners, supporting install sources, installed assets,
 * and component-specific R5 field declarations.
 */

import {
  FOUNDATION_DOCUMENTATION_FACTS,
  FOUNDATION_EXAMPLE_SECTIONS,
} from "@/lib/foundation-documentation";
import {
  AGENT_EXPERIENCE_DOCUMENTATION_FACTS,
  AGENT_EXPERIENCE_EXAMPLE_SECTIONS,
} from "@/lib/agent-experience-documentation";
import {
  OPERATIONAL_DOCUMENTATION_FACTS,
  OPERATIONAL_EXAMPLE_SECTIONS,
} from "@/lib/operational-documentation";

export const REQUIRED_DOCUMENTATION_FIELDS = [
  "purpose",
  "appropriateUse",
  "example",
  "states",
  "api",
  "dependencies",
  "accessibility",
  "limitations",
  "source",
  "fullPack",
] as const;

export type DocumentationField =
  (typeof REQUIRED_DOCUMENTATION_FIELDS)[number];
export type DocumentationFieldStatus =
  | "complete"
  | "pending"
  | "not-applicable";

export interface GroupedDocumentationOwner {
  route: `/components/${string}`;
  anchor: string;
  label: string;
}

export const GROUPED_DOCUMENTATION = {
  "components/ui/agent-dot.tsx": {
    route: "/components/atoms",
    anchor: "component-ui-agent-dot",
    label: "Agent dot",
  },
  "components/ui/badge.tsx": {
    route: "/components/atoms",
    anchor: "component-ui-badge",
    label: "Badge",
  },
  "components/ui/button.tsx": {
    route: "/components/atoms",
    anchor: "component-ui-button",
    label: "Button",
  },
  "components/ui/card.tsx": {
    route: "/components/cards",
    anchor: "component-ui-card",
    label: "Card",
  },
  "components/ui/disclosure.tsx": {
    route: "/components/thinking-process",
    anchor: "component-ui-disclosure",
    label: "Disclosure",
  },
  "components/ui/icon-button.tsx": {
    route: "/components/atoms",
    anchor: "component-ui-icon-button",
    label: "Icon button",
  },
  "components/ui/inline-confirm-button.tsx": {
    route: "/components/permission-history",
    anchor: "component-ui-inline-confirm-button",
    label: "Inline confirm button",
  },
  "components/ui/input.tsx": {
    route: "/components/atoms",
    anchor: "component-ui-input",
    label: "Input",
  },
  "components/ui/interactive-container.tsx": {
    route: "/components/session-list",
    anchor: "component-ui-interactive-container",
    label: "Interactive container",
  },
  "components/ui/legend.tsx": {
    route: "/components/agent-capability-matrix",
    anchor: "component-ui-legend",
    label: "Legend",
  },
  "components/ui/scope-chip.tsx": {
    route: "/components/scope-escalation",
    anchor: "component-ui-scope-chip",
    label: "Scope chip",
  },
  "components/ui/scroll-fade.tsx": {
    route: "/components/tab-strip",
    anchor: "component-ui-scroll-fade",
    label: "Scroll fade",
  },
  "components/ui/tag.tsx": {
    route: "/components/settings",
    anchor: "component-ui-tag",
    label: "Tag",
  },
  "components/ui/textarea.tsx": {
    route: "/components/atoms",
    anchor: "component-ui-textarea",
    label: "Textarea",
  },
  "components/ui/toggle.tsx": {
    route: "/components/memory-settings-row",
    anchor: "component-ui-toggle",
    label: "Toggle",
  },
  "components/ui/tooltip.tsx": {
    route: "/components/atoms",
    anchor: "component-ui-tooltip",
    label: "Tooltip",
  },
  "components/loaders/braille-loader.tsx": {
    route: "/components/workflow-canvas",
    anchor: "component-loaders-braille-loader",
    label: "Braille loader",
  },
  "components/loaders/spinner.tsx": {
    route: "/components/atoms",
    anchor: "component-loaders-spinner",
    label: "Spinner",
  },
  "components/surfaces/mini-chart.tsx": {
    route: "/components/metric-card",
    anchor: "component-surfaces-mini-chart",
    label: "Mini chart",
  },
  "components/surfaces/session-row.tsx": {
    route: "/components/session-list",
    anchor: "component-surfaces-session-row",
    label: "Session row",
  },
  "components/surfaces/settings-row.tsx": {
    route: "/components/memory-settings-row",
    anchor: "component-surfaces-settings-row",
    label: "Settings row",
  },
  "components/shell/theme-toggle.tsx": {
    route: "/components/atoms",
    anchor: "component-shell-theme-toggle",
    label: "Theme toggle",
  },
  "components/agent/approval-actions.tsx": {
    route: "/components/permission-request",
    anchor: "component-agent-approval-actions",
    label: "Approval actions",
  },
  "components/agent/approval-card-base.tsx": {
    route: "/components/permission-request",
    anchor: "component-agent-approval-card-base",
    label: "Approval card base",
  },
  "components/agent/audit-log-row.tsx": {
    route: "/components/audit-log",
    anchor: "component-agent-audit-log-row",
    label: "Audit log row",
  },
  "components/agent/conversation-rich.tsx": {
    route: "/components/citation-card",
    anchor: "component-agent-conversation-rich",
    label: "Conversation rich",
  },
  "components/agent/human-approval-card.tsx": {
    route: "/components/human-approval",
    anchor: "component-agent-human-approval-card",
    label: "Human approval card",
  },
  "components/agent/long-running-task-card.tsx": {
    route: "/components/long-running-task",
    anchor: "component-agent-long-running-task-card",
    label: "Long-running task card",
  },
  "components/agent/permission-history-row.tsx": {
    route: "/components/permission-history",
    anchor: "component-agent-permission-history-row",
    label: "Permission history row",
  },
  "components/agent/provider-outage-notice.tsx": {
    route: "/components/provider-outage",
    anchor: "component-agent-provider-outage-notice",
    label: "Provider outage notice",
  },
  "components/agent/question-options-card.tsx": {
    route: "/components/question-options",
    anchor: "component-agent-question-options-card",
    label: "Question options card",
  },
  "components/agent/reasoning-activity.tsx": {
    route: "/components/trace-block",
    anchor: "component-agent-reasoning-activity",
    label: "Reasoning activity",
  },
  "components/agent/retry-failure-card.tsx": {
    route: "/components/retry-failure",
    anchor: "component-agent-retry-failure-card",
    label: "Retry failure card",
  },
  "components/agent/run-control-bar.tsx": {
    route: "/components/run-controls",
    anchor: "component-agent-run-control-bar",
    label: "Run control bar",
  },
  "components/agent/run-details-panel.tsx": {
    route: "/components/run-details",
    anchor: "component-agent-run-details-panel",
    label: "Run details panel",
  },
  "components/agent/software-connect-card.tsx": {
    route: "/components/software-connect",
    anchor: "component-agent-software-connect-card",
    label: "Software connect card",
  },
  "components/agent/status-dot.tsx": {
    route: "/components/status-legend",
    anchor: "component-agent-status-dot",
    label: "Status dot",
  },
  "components/agent/status-glyph.tsx": {
    route: "/components/thinking-process",
    anchor: "component-agent-status-glyph",
    label: "Status glyph",
  },
  "components/agent/tool-call-card.tsx": {
    route: "/components/tool-call",
    anchor: "component-agent-tool-call-card",
    label: "Tool call card",
  },
  "components/agent/url-favicon.tsx": {
    route: "/components/citation-card",
    anchor: "component-agent-url-favicon",
    label: "URL favicon",
  },
  "components/control-plane/agent-fleet-row.tsx": {
    route: "/components/agent-fleet",
    anchor: "component-control-plane-agent-fleet-row",
    label: "Agent fleet row",
  },
  "components/control-plane/agent-message-handoff-card.tsx": {
    route: "/components/agent-message-handoff",
    anchor: "component-control-plane-agent-message-handoff-card",
    label: "Agent message handoff card",
  },
  "components/control-plane/cost-attribution-row.tsx": {
    route: "/components/cost-attribution",
    anchor: "component-control-plane-cost-attribution-row",
    label: "Cost attribution row",
  },
  "components/control-plane/mcp-server-list.tsx": {
    route: "/components/mcp-servers",
    anchor: "component-control-plane-mcp-server-list",
    label: "MCP server list",
  },
  "components/control-plane/orchestrator-delegation-card.tsx": {
    route: "/components/orchestrator-delegation",
    anchor: "component-control-plane-orchestrator-delegation-card",
    label: "Orchestrator delegation card",
  },
  "components/control-plane/permission-legend.tsx": {
    route: "/components/permission-scope-map",
    anchor: "component-control-plane-permission-legend",
    label: "Permission legend",
  },
  "components/control-plane/scope-escalation-request.tsx": {
    route: "/components/scope-escalation",
    anchor: "component-control-plane-scope-escalation-request",
    label: "Scope escalation request",
  },
  "components/control-plane/skills-management-panel.tsx": {
    route: "/components/skills-management",
    anchor: "component-control-plane-skills-management-panel",
    label: "Skills management panel",
  },
  "components/control-plane/stuck-needs-input-card.tsx": {
    route: "/components/stuck-needs-input",
    anchor: "component-control-plane-stuck-needs-input-card",
    label: "Stuck needs input card",
  },
  "components/board/assignee-stack.tsx": {
    route: "/components/kanban-card",
    anchor: "component-board-assignee-stack",
    label: "Assignee stack",
  },
  "components/board/board-column-frame.tsx": {
    route: "/components/task-card",
    anchor: "component-board-board-column-frame",
    label: "Board column frame",
  },
  "components/board/delete-column-dialog.tsx": {
    route: "/components/kanban-column",
    anchor: "component-board-delete-column-dialog",
    label: "Delete column dialog",
  },
  "components/workspace/runtime-section.tsx": {
    route: "/components/runtime-process-list",
    anchor: "component-workspace-runtime-section",
    label: "Runtime section",
  },
  "components/action-modals/action-modal.tsx": {
    route: "/components/action-modals",
    anchor: "component-action-modals-action-modal",
    label: "Action modal",
  },
  "components/action-modals/cloud-empty-state-modal.tsx": {
    route: "/components/action-modals",
    anchor: "component-action-modals-cloud-empty-state-modal",
    label: "Cloud empty state modal",
  },
  "components/action-modals/document-glyph.tsx": {
    route: "/components/action-modals",
    anchor: "component-action-modals-document-glyph",
    label: "Document glyph",
  },
  "components/action-modals/file-icon.tsx": {
    route: "/components/action-modals",
    anchor: "component-action-modals-file-icon",
    label: "File icon",
  },
  "components/action-modals/knowledge-attach-modal.tsx": {
    route: "/components/action-modals",
    anchor: "component-action-modals-knowledge-attach-modal",
    label: "Knowledge attach modal",
  },
  "components/action-modals/tabs-bar.tsx": {
    route: "/components/action-modals",
    anchor: "component-action-modals-tabs-bar",
    label: "Tabs bar",
  },
  "components/action-modals/update-project-modal.tsx": {
    route: "/components/action-modals",
    anchor: "component-action-modals-update-project-modal",
    label: "Update project modal",
  },
  "components/action-modals/upload-documents-modal.tsx": {
    route: "/components/action-modals",
    anchor: "component-action-modals-upload-documents-modal",
    label: "Upload documents modal",
  },
} as const satisfies Record<string, GroupedDocumentationOwner>;

export interface SupportingSourceOwner {
  ownerSourcePath: string;
  anchor: string;
  reason: string;
  catalogueSource: boolean;
}

export const SUPPORTING_SOURCE_OWNERS = {
  "components/ui/field.tsx": {
    ownerSourcePath: "components/inputs/field.tsx",
    anchor: "supporting-ui-field",
    reason: "Convenience re-export of the canonical Field implementation and types.",
    catalogueSource: true,
  },
  "components/ui/theme-toggle.tsx": {
    ownerSourcePath: "components/shell/theme-toggle.tsx",
    anchor: "supporting-ui-theme-toggle",
    reason: "Convenience re-export of the canonical ThemeToggle implementation and hook.",
    catalogueSource: true,
  },
  "components/loaders/braille-spinners.ts": {
    ownerSourcePath: "components/loaders/braille-loader.tsx",
    anchor: "supporting-loaders-braille-spinners",
    reason: "Frame data, generator helpers, and types consumed by BrailleLoader.",
    catalogueSource: true,
  },
  "components/surfaces/metric-card-tokens.ts": {
    ownerSourcePath: "components/surfaces/metric-card.tsx",
    anchor: "supporting-surfaces-metric-card-tokens",
    reason: "Shared style tokens used by MetricCard and StatusCard.",
    catalogueSource: true,
  },
  "components/board/board-priority.ts": {
    ownerSourcePath: "components/board/kanban-card.tsx",
    anchor: "supporting-board-board-priority",
    reason: "Priority type and presentation metadata used by board cards.",
    catalogueSource: true,
  },
  "components/agent-setup/setup-states.ts": {
    ownerSourcePath: "components/agent-setup/agent-card-detail.tsx",
    anchor: "supporting-agent-setup-setup-states",
    reason: "The Shared setup state vocabulary section renders CONNECTION_META, LIFECYCLE_META, HANDOFF_META, and the re-exported PERMISSION_TONE_CLASS.",
    catalogueSource: false,
  },
  "components/agent/status-meta.ts": {
    ownerSourcePath: "components/agent/status-pill.tsx",
    anchor: "supporting-agent-status-meta",
    reason: "Shared status labels, icons, tones, and dot styles.",
    catalogueSource: false,
  },
  "components/agent/status-types.ts": {
    ownerSourcePath: "components/agent/status-pill.tsx",
    anchor: "supporting-agent-status-types",
    reason: "Shared status type vocabulary.",
    catalogueSource: false,
  },
  "components/memory/memory-types.ts": {
    ownerSourcePath: "components/memory/memory-fact-card.tsx",
    anchor: "supporting-memory-memory-types",
    reason: "Shared memory layer, state, and provenance types and metadata.",
    catalogueSource: false,
  },
  "components/tasks/task-types.ts": {
    ownerSourcePath: "components/tasks/task-envelope-card.tsx",
    anchor: "supporting-tasks-task-types",
    reason: "Shared task, artifact, and checkpoint types and metadata.",
    catalogueSource: false,
  },
  "components/ui/tone.ts": {
    ownerSourcePath: "components/ui/scope-chip.tsx",
    anchor: "supporting-ui-tone",
    reason: "Shared permission tone type and class mapping.",
    catalogueSource: false,
  },
  "components/workspace/workspace-types.ts": {
    ownerSourcePath: "components/workspace/agent-session-row.tsx",
    anchor: "supporting-workspace-workspace-types",
    reason: "Shared workspace session and run contracts.",
    catalogueSource: false,
  },
  "lib/edge-key.ts": {
    ownerSourcePath: "components/control-plane/agent-communication-graph.tsx",
    anchor: "supporting-lib-edge-key",
    reason: "Stable graph-edge key helper shared by graph components.",
    catalogueSource: false,
  },
  "lib/format-duration.ts": {
    ownerSourcePath: "components/agent/tool-call-card.tsx",
    anchor: "supporting-lib-format-duration",
    reason: "Shared short-duration formatter.",
    catalogueSource: false,
  },
  "lib/format-number.ts": {
    ownerSourcePath: "components/agent/cost-chip.tsx",
    anchor: "supporting-lib-format-number",
    reason: "Shared compact-number formatter.",
    catalogueSource: false,
  },
} as const satisfies Record<string, SupportingSourceOwner>;

export const INSTALLED_ASSET_OWNERS = {
  "public/workflow-grid.svg": {
    ownerSourcePath: "components/workflow/workflow-canvas.tsx",
    reason: "Grid texture rendered by WorkflowCanvas.",
  },
} as const satisfies Record<
  string,
  { ownerSourcePath: string; reason: string }
>;

export type DocumentationFieldDeclaration =
  | {
      status: "complete" | "not-applicable";
      evidence: string;
      anchor: string;
    }
  | {
      status: "pending";
      evidence: string;
      anchor?: string | null;
    };

export type ComponentFieldDeclarations = Partial<
  Record<DocumentationField, DocumentationFieldDeclaration>
>;

function fieldAnchor(sourcePath: string, field: DocumentationField): string {
  const grouped = GROUPED_DOCUMENTATION[
    sourcePath as keyof typeof GROUPED_DOCUMENTATION
  ];
  const componentAnchor =
    grouped?.anchor ??
    `component-${sourcePath
      .replace(/^components\//, "")
      .replace(/\.tsx?$/, "")
      .replaceAll("/", "-")}`;
  const fieldSlug = field.replace(
    /[A-Z]/g,
    (letter) => `-${letter.toLowerCase()}`,
  );
  return `${componentAnchor}-${fieldSlug}`;
}

function completeField(
  sourcePath: string,
  field: DocumentationField,
  evidence: string,
): DocumentationFieldDeclaration {
  return {
    status: "complete",
    evidence,
    anchor: fieldAnchor(sourcePath, field),
  };
}

/**
 * Fields without a declaration are explicitly pending. A component-specific
 * declaration is added only after the owning page contains the matching
 * visible section.
 */
const DOCUMENTATION_FACTS = {
  ...FOUNDATION_DOCUMENTATION_FACTS,
  ...AGENT_EXPERIENCE_DOCUMENTATION_FACTS,
  ...OPERATIONAL_DOCUMENTATION_FACTS,
};

const DOCUMENTATION_EXAMPLE_SECTIONS = {
  ...FOUNDATION_EXAMPLE_SECTIONS,
  ...AGENT_EXPERIENCE_EXAMPLE_SECTIONS,
  ...OPERATIONAL_EXAMPLE_SECTIONS,
};

export const DOCUMENTATION_FIELD_DECLARATIONS = Object.fromEntries(
  Object.entries(DOCUMENTATION_FACTS).map(
    ([sourcePath, documentation]) => [
      sourcePath,
      {
        purpose: completeField(sourcePath, "purpose", documentation.purpose),
        appropriateUse: completeField(
          sourcePath,
          "appropriateUse",
          documentation.appropriateUse,
        ),
        example: completeField(
          sourcePath,
          "example",
          `${sourcePath} has a representative live example in the "${DOCUMENTATION_EXAMPLE_SECTIONS[sourcePath as keyof typeof DOCUMENTATION_EXAMPLE_SECTIONS]}" section on ${documentationRouteForSourcePath(sourcePath)}.`,
        ),
        states: completeField(sourcePath, "states", documentation.states),
        api: completeField(sourcePath, "api", documentation.api),
        dependencies: completeField(
          sourcePath,
          "dependencies",
          documentation.dependencies,
        ),
        accessibility: completeField(
          sourcePath,
          "accessibility",
          documentation.accessibility,
        ),
        limitations: completeField(
          sourcePath,
          "limitations",
          documentation.limitations,
        ),
        source: completeField(
          sourcePath,
          "source",
          `Source: ${sourcePath}.`,
        ),
        fullPack: completeField(
          sourcePath,
          "fullPack",
          `${sourcePath} is documented at ${documentationRouteForSourcePath(sourcePath)} and installs only through the single Kansho full pack; no individual component install is offered.`,
        ),
      },
    ],
  ),
) satisfies Record<string, ComponentFieldDeclarations>;

export type VisibleDocumentationFieldDeclaration = Extract<
  DocumentationFieldDeclaration,
  { status: "complete" | "not-applicable" }
>;

export interface VisibleDocumentationField {
  sourcePath: string;
  field: DocumentationField;
  declaration: VisibleDocumentationFieldDeclaration;
}

export function visibleDocumentationFieldsForRoute(
  route: string,
  declarations: Record<string, ComponentFieldDeclarations> =
    DOCUMENTATION_FIELD_DECLARATIONS,
): VisibleDocumentationField[] {
  const entries: VisibleDocumentationField[] = [];

  for (const [sourcePath, fields] of Object.entries(declarations)) {
    if (documentationRouteForSourcePath(sourcePath) !== route) continue;
    for (const [field, declaration] of Object.entries(fields) as Array<
      [DocumentationField, DocumentationFieldDeclaration]
    >) {
      if (!declaration || declaration.status === "pending") continue;
      entries.push({ sourcePath, field, declaration });
    }
  }

  return entries;
}

export function groupedDocumentationForRoute(route: string) {
  return Object.entries(GROUPED_DOCUMENTATION)
    .filter(([, owner]) => owner.route === route)
    .map(([sourcePath, owner]) => ({ sourcePath, ...owner }));
}

export function documentationRouteForSourcePath(
  sourcePath: string,
): `/components/${string}` {
  const grouped = GROUPED_DOCUMENTATION[
    sourcePath as keyof typeof GROUPED_DOCUMENTATION
  ];
  if (grouped) return grouped.route;

  const stem = sourcePath.split("/").at(-1)?.replace(/\.tsx?$/, "");
  return `/components/${stem ?? ""}`;
}

export function supportingDocumentationForRoute(route: string) {
  return Object.entries(SUPPORTING_SOURCE_OWNERS)
    .filter(
      ([, support]) =>
        documentationRouteForSourcePath(support.ownerSourcePath) === route,
    )
    .map(([sourcePath, support]) => ({ sourcePath, ...support }));
}
