# Component Catalogue

> **For AI agents:** This is the canonical index of every component in this library.
> Read this file to locate a component — do **not** scan `components/` or `app/components/` blindly.
>
> - Source lives in `components/<family>/<file>.tsx`.
> - Every component has a demo/docs page at `app/components/<slug>/page.tsx` (the slug usually matches the file name). The browsable index is `app/components/page.tsx`.
> - Shared utilities live in `lib/`. Tests sit in `__tests__/` folders next to their components.
> - When adding a component: add the source file, add a demo page, and **add a row to this catalogue**.

**Families at a glance:**

| Family | Theme |
|---|---|
| `ui/` | Atomic primitives — buttons, badges, inputs, menus, tooltips |
| `inputs/` | Richer form inputs — combobox, multi-select, token input |
| `loaders/` | Loading states — spinners, skeletons |
| `surfaces/` | Data display — tables, metric cards, modals, charts |
| `shell/` | App chrome — app shell, side nav, top nav, command palette |
| `agent/` | Agent conversation UI — messages, tool calls, approvals, reasoning |
| `agent-setup/` | Agent configuration — teams, roles, capabilities, handoffs |
| `control-plane/` | Fleet orchestration — missions, budgets, permissions, MCP |
| `monitor/` | Live monitoring — activity feeds, agent status tiles |
| `memory/` | Agent memory — facts, layers, provenance, conflicts |
| `tasks/` | Task lifecycle — artifacts, dependencies, proofs, rerouting |
| `board/` | Kanban — drag-and-drop board, columns, cards |
| `workflow/` | Workflow graphs — canvas, nodes, edges, config panel |
| `workspace/` | Session workspace — sidebars, runtime panels, chat header |
| `sandbox/` | Code & execution — diff view, file tree, terminal, test results |
| `action-modals/` | Project/knowledge modals — uploads, attachments, tabs |
| `playground/` | Internal demo scaffolding for this library's docs pages |

### Public classification and documentation ownership

This catalogue is the canonical 219-row install inventory: 214 reusable public
components and five supporting catalogue sources. The full registry import
closure adds ten more supporting TypeScript modules and one asset.

Typed classification, supporting-source owners, grouped documentation routes,
stable anchors, and component-specific documentation evidence live in
`lib/documentation-manifest.ts`. A component without a same-name route must have
an explicit grouped entry there; imports never establish documentation ownership.

---

## components/ui/

| File | Exports | Description |
|---|---|---|
| `agent-dot.tsx` | `AgentDot` | Small colored indicator dot for agent identity, supports tone variants (blue/green/amber/red/neutral) |
| `alert.tsx` | `Alert` | Alert banner with icon, title, message, optional CTA button and dismiss action, supports tone variants |
| `badge.tsx` | `Badge` | Compact label in dot/numeric/pill variants with tone and emphasis options for counts and statuses |
| `breadcrumb.tsx` | `Breadcrumb` | Navigation breadcrumb trail with optional icon, size variants, ellipsis, and collapsed sub-items |
| `button-group.tsx` | `ButtonGroup`, `ButtonGroupItem` | Button group container and individual items with active/loading/destructive states |
| `button.tsx` | `Button` | Primary action button with variant/size options, loading state, and asChild support |
| `card.tsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Flexible container card with optional header/footer, supports surface/muted/outline variants |
| `checkbox.tsx` | `Checkbox`, `CheckboxField`, `CheckboxRow` | Native checkbox with optional field label and error messaging, supports indeterminate state |
| `choice-card.tsx` | `ChoiceCardGroup`, `ChoiceCard` | Radio group component using card layout with optional description and validation |
| `context-menu.tsx` | `ContextMenu` | Right-click context menu with items, checkboxes, radio options, submenus, and keyboard support |
| `date-picker.tsx` | `DatePicker`, `DatePickerCalendar` | Popover date picker supporting single/range modes with disabled date matching and clear button |
| `disclosure.tsx` | `Disclosure`, `DisclosureTrigger`, `DisclosureContent` | Expandable disclosure/accordion pattern with chevron animation |
| `dropdown-menu.tsx` | `DropdownMenu` | Dropdown menu with items, checkboxes, radio options, submenus, and keyboard navigation |
| `field.tsx` | `Field` (re-export) | Re-export of `inputs/field.tsx` |
| `icon-button.tsx` | `IconButton` | Compact icon-only button for toolbar/header actions |
| `inline-confirm-button.tsx` | `InlineConfirmButton` | Two-click destructive action button with auto-revert and Escape cancel |
| `input.tsx` | `Input` | Single-line text input with field status styling |
| `interactive-container.tsx` | `InteractiveContainer` | Wrapper that conditionally renders button or div based on onClick prop, supports pressed/expanded/controls |
| `kbd.tsx` | `Kbd` | Keyboard shortcut chip — the single presentational primitive for shortcut hints in search fields, command inputs, palette, and top nav |
| `legend.tsx` | `Legend` | Chart legend displaying color swatches with labels |
| `pagination.tsx` | `Pagination`, `PaginationCompact` | Pagination navigation with boundary/sibling options, ellipsis handling, and compact variant |
| `radio.tsx` | `Radio`, `RadioField`, `RadioRow` | Native radio input with field label, description, and error messaging |
| `scope-chip.tsx` | `ScopeChip` | Small chip displaying permission scope string with tone indicator (allowed/scoped/denied/neutral) |
| `scroll-fade.tsx` | `ScrollFade` | Horizontal scroll container with gradient fade on edges when content overflows |
| `separator.tsx` | `Separator` | Visual divider in horizontal or vertical orientation |
| `step-indicator.tsx` | `StepIndicator`, `StepIndicatorStep` | Compact horizontal progress for short guided flows — numbered dots with connectors, done/current/upcoming states, aria-current on the current step |
| `tag.tsx` | `Tag` | Inline removable tag/chip with tone variants and optional dismiss button |
| `textarea.tsx` | `Textarea` | Multi-line text input with resize disabled and field status styling |
| `theme-toggle.tsx` | re-export | Re-export of `shell/theme-toggle.tsx` |
| `time.tsx` | `Time` | Live, auto-ticking relative timestamp (accepts Date/ISO/epoch ms); hydration-safe, with absolute title and machine-readable dateTime |
| `toggle.tsx` | `Toggle` | Switch-style boolean toggle in sm/md sizes with smooth animation |
| `tooltip.tsx` | `Tooltip`, `TooltipProvider` | Floating tooltip with configurable delay and side positioning |

## components/inputs/

| File | Exports | Description |
|---|---|---|
| `combobox.tsx` | `Combobox` | Searchable dropdown with grouped options, custom value support, loading state, and keyboard navigation |
| `command-input.tsx` | `CommandInput` | Terminal-style command input with prefix, suggestions dropdown, and arrow/Escape navigation |
| `copyable-field.tsx` | `CopyableField` | Read-only display field for sensitive data (secrets/URLs/code) with copy, reveal, and open-in-new-tab actions |
| `field.tsx` | `Field`, `fieldRing` | Form field wrapper threading label, description, error message, and validation state to inputs (canonical location) |
| `inline-editable.tsx` | `InlineEditable` | In-place text/textarea editor with commit/cancel buttons, validation, and error display |
| `model-picker.tsx` | `ModelPicker` | Single dropdown for model selection: provider glyph, label, effort suffix, right-aligned price hint, grouped options with budget tags, and disabled rows with a hover reason |
| `multi-select.tsx` | `MultiSelect` | Multi-select dropdown with filter search, selected chips, and clear-all action |
| `number-stepper.tsx` | `NumberStepper` | Numeric input with +/- buttons, min/max constraints, optional unit label |
| `password-input.tsx` | `PasswordInput` | Password field with reveal/hide toggle, copy button, and mode variants (current/new) |
| `search-input.tsx` | `SearchInput` | Search field with leading icon, clear button, optional loading state, and keyboard shortcut hint |
| `select.tsx` | `Select` | Dropdown select with option descriptions, disabled options, and size variants |
| `token-input.tsx` | `TokenInput` | Tag-style input for multiple tokens/tags with validation, max limit, and keyboard navigation |

## components/loaders/

| File | Exports | Description |
|---|---|---|
| `braille-loader.tsx` | `BrailleLoader` | Animated spinner using braille characters, respects prefers-reduced-motion, supports custom frames |
| `braille-spinners.ts` | spinner frame sets | Frame definitions consumed by `BrailleLoader` |
| `spinner.tsx` | `Spinner` | The kit-wide running/loading renderer — a thin BrailleLoader wrapper (xs/sm/md sizes, inherited colour); decorative by default, optional `label` announces via `role="status"`. Used by Button, fields, and status rows |
| `skeleton.tsx` | `Skeleton`, `SkeletonText` | Placeholder loading state with configurable shape (rect/text/circle/line) and dimensions |

## components/surfaces/

| File | Exports | Description |
|---|---|---|
| `data-table.tsx` | `DataTable` | Full-featured data table with sorting, row click, optional row selection (checkbox column), skeleton loading rows, empty state, sticky first column, and density modes |
| `log-table.tsx` | `LogTable` | Monospace log viewer displaying entries with timestamp, level tags, source, message, and metadata |
| `metric-card.tsx` | `MetricCard` | KPI display card with value, unit, delta indicator (up/down), optional trend chart, and legend |
| `metric-card-tokens.ts` | tokens | Style tokens for `MetricCard` |
| `mini-chart.tsx` | `MiniChart` | Compact SVG chart (line/area/bar variants) for trend visualization with tone options |
| `modal.tsx` | `Modal`, `Sheet` | Modal dialog and side sheet components with header, footer, dismissible overlay, and size variants |
| `session-row.tsx` | `SessionRow`, `SessionList` | List item/container for sessions showing status, agent, branch, tokens, cost, duration metadata |
| `settings-row.tsx` | `SettingsSection`, `SettingsRow` | Settings panel section and individual setting rows with label, description, control, badge, and status hint |
| `status-card.tsx` | `StatusCard` | Status display card with icon, label, value, detail, tone-based dot indicator, and trailing content |
| `toast.tsx` | `Toast`, `Toaster`, `useToast` | Transient feedback toast (neutral/success/danger/warning) with leading status icon, optional undo action and dismiss; `Toaster` provider + `useToast` hook manage a bottom-right viewport (max 3, auto-dismiss, hover/focus pause, enter-only motion) |

## components/shell/

| File | Exports | Description |
|---|---|---|
| `app-shell.tsx` | `AppShell`, `AppShellHeader`, `AppShellContent` | Application frame with sidebar, sticky header, scrollable content, and rounded inset card layout |
| `collapsed-side-nav.tsx` | `CollapsedSideNav` | Collapsed sidebar rail showing workspace initials, icon navigation items with badges, expand button |
| `command-palette.tsx` | `CommandPalette` | Full-screen command/search palette with grouped items, recent section, keyboard navigation, and fallback action |
| `empty-state.tsx` | `EmptyState` | Empty state placeholder with icon, title, description, and primary/secondary action buttons |
| `page-header.tsx` | `PageHeader` | Page header with title, subtitle, metadata, badge, action buttons, and optional tabs with counts |
| `panel-shell.tsx` | `PanelShell` | Destination-view scaffold: a sticky header (back affordance · title · optional meta + actions slots) over a centered, max-width content column — the shared frame for Activity, Analytics, Git, Replay, and peers |
| `setup-check-row.tsx` | `SetupCheckRow`, `SetupCheckStatus` | One item in a setup/readiness checklist: leading status glyph (pending/checking/ok/fail/skipped), title + description, trailing action slot; sr-only status word announces changes |
| `side-nav.tsx` | `SideNav`, `SideNavSectionView`, `SideNavRow` | Full sidebar navigation with workspace info, collapsible sections, status indicators, badges, and footer |
| `status-bar.tsx` | `StatusBar`, `StatusBarPath` | 28px bottom IDE status bar with leading/trailing slots over a 1px top border; StatusBarPath renders monospace path text |
| `theme-toggle.tsx` | `ThemeToggle`, `useTheme` | Light/dark/system tri-state theme toggle; persists to localStorage (`kansho.theme`), "system" follows the OS live |
| `top-nav.tsx` | `TopNav` | Sticky top navigation bar with breadcrumbs, tag metadata, search button, actions, notifications, user status |
| `window-toolbar.tsx` | `WindowToolbar` | 40px IDE window chrome bar with optional macOS traffic-light inset and leading/center/trailing slots over a 1px bottom border |

## components/agent/

| File | Exports | Description |
|---|---|---|
| `agent-plan-activity.tsx` | `AgentPlanActivity`, `PlanHeader`, `PlanUpdateNote`, `PlanRunningStep` | Embedded plan execution tracker with update notes, header, running step, and activity checklist |
| `approval-actions.tsx` | `ApprovalActions` | Renders approve/deny/action buttons with optional static preview styling |
| `approval-card-base.tsx` | `ApprovalCardBase` | Layout wrapper for approval/permission cards with icon, header, summary, details, and footer |
| `audit-log-row.tsx` | `AuditLogRow` | Single audit event row showing timestamp, event type, actor, target, outcome, and expandable details |
| `citation-card.tsx` | `CitationCard`, `InlineCitation` | Card displaying source metadata (web/doc/code/memory) with snippet; inline numeric badge for footnote-style refs |
| `code-block.tsx` | `CodeBlock` | Syntax-highlighted code display with line numbers, copy button, diff highlighting, and maxHeight scrolling |
| `compose-box.tsx` | `ComposeBox` | Chat input with callback-gated attach, mention, picker, submit, stop, and streaming queue controls |
| `conversation-rich.tsx` | `ChatContainer`, `ChatImageAttachment`, `SourcePill`, `SourcePillGroup`, `InlineCopyButton` | Chat layout container, image figure with actions, source domain pills, and inline copy button |
| `cost-chip.tsx` | `CostChip` | Compact display of token count and/or USD cost with icons in a rounded pill |
| `human-approval-card.tsx` | `HumanApprovalCard` | Agent approval request card with action, urgency level, diff stats, and approve/deny/review buttons |
| `inline-artifact-card.tsx` | `InlineArtifactCard` | In-thread artifact card with file-type glyph, name, one-line meta, and Open (primary) / optional Diff / Download actions; kinds file/document/image/report/patch; quiet surface sized for a prose column |
| `inline-url-pill.tsx` | `InlineUrlPill` | Inline clickable URL chip with a no-network favicon stand-in (host monogram / globe) and truncated display text |
| `long-running-task-card.tsx` | `LongRunningTaskCard` | Task progress card showing status, elapsed/ETA, progress bar, last update, and pause/cancel buttons |
| `markdown-block.tsx` | `MarkdownBlock` | Scoped markdown styler for headings, lists, inline code, fenced code blocks (contained horizontal scroll), blockquotes, and tables with comfortable/compact density |
| `memory-viewer.tsx` | `MemoryViewer` | List of agent memory facts with kind (working/persistent), confidence, source, timestamp, and edit/delete buttons |
| `message-action-toolbar.tsx` | `MessageActionToolbar`, `makeActions` | Floating toolbar with copy, retry, edit, branch, react, share, thumbs up/down icons |
| `message-bubble.tsx` | `MessageBubble` | Chat message container with role, author, timestamp, status badge, and optional metadata/footer; assistant replies default to unboxed 15px/1.6 prose (user/tool stay boxed), and `variant="bubble"` opts an assistant reply back into the box |
| `message-group.tsx` | `MessageGroup`, `DayDivider` | Thread coalescing wrapper that renders the author/timestamp header once for a run of same-author `MessageBubble`s (clones later bubbles with `hideHeader`); `DayDivider` is a quiet centred date rule announced as a separator |
| `permission-history-row.tsx` | `PermissionHistoryRow` | Permission decision row (granted/denied/always/revoked) with actor, scope, timestamp, and revoke affordance |
| `permission-request.tsx` | `PermissionRequest` | Permission gate card with title, rationale, risk level, requested scopes, and approve/deny/always buttons |
| `plan-todo.tsx` | `PlanTodo` | Hierarchical checklist with pending/running/done/skipped statuses, toggle interaction, and progress counter |
| `progress-meter.tsx` | `ProgressMeter` | Horizontal progress bar with label, value/max, thresholds, and dynamic tone escalation (warning/danger) |
| `provider-outage-notice.tsx` | `ProviderOutageNotice` | Warning banner for service issues (busy/rate-limited/timeout/outage) with countdown and retry action |
| `question-options-card.tsx` | `QuestionOptionsCard`, `QuestionWizard`, `WizardComplete` | Interactive clarifying question UI with single/multi-select, "Other" text field, and wizard sequencing |
| `reasoning-activity.tsx` | `ReasoningActivity` | Collapsible reasoning block showing query, action, sources with streaming animations |
| `retry-failure-card.tsx` | `RetryFailureCard` | Error card with title, cause, attempt counter, stack trace, and retry/escalate-to-human actions |
| `run-control-bar.tsx` | `RunControlBar` | Compact state pill with callback-gated controls to start, pause, resume, cancel, retry, or reset |
| `run-details-panel.tsx` | `RunDetailsPanel` | Right-sidebar panel showing run metadata (id, agent, model, tokens, cost), progress, and steps list |
| `skills-picker.tsx` | `SkillsPicker` | Searchable dropdown menu of skills grouped by category with recently-used section and multi-select support |
| `software-connect-card.tsx` | `SoftwareConnectCard` | Brand-led approval card for connecting to external tools with scope split-button (once/session/always) |
| `status-dot.tsx` | `StatusDot` | Tiny colored dot with pulsing halo for running status, used in monitoring and activity feeds |
| `status-glyph.tsx` | `StatusGlyph` | The shared reasoning/status glyph: a tinted circle + status icon (BrailleLoader for running, blocked included) that cross-fades on status change via icon-swap; sm/md/lg sizes. Used across the agent reasoning family |
| `status-pill.tsx` | `StatusPill` | Inline status badge with icon and label (pending/running/success/error/skipped/paused) |
| `step-status-row.tsx` | `StepStatusRow` | Single step in a timeline with indexed circle, title, duration, description, and vertical connectors |
| `streaming-indicator.tsx` | `StreamingIndicator` | Live streaming state display (thinking/streaming/tool/done/stalled) with optional token rate, three variants |
| `thinking-indicator.tsx` | `ThinkingIndicator` | Chat-position typing indicator — three gently pulsing dots with agent identity dot, shown between send and first streamed token; respects prefers-reduced-motion |
| `thinking-process.tsx` | `ThinkingProcess`, `ThinkingInlinePill` | Expanded reasoning trace showing queued/running/complete steps with sources and block reasons; shared StatusGlyph throughout, numeric `durationMs`, and a `dashed` skin variant (the TraceBlock look) |
| `tool-call-card.tsx` | `ToolCallCard` | Collapsible tool execution card showing name, status, duration, tokens, input/output JSON, and error output; row variant leads with a StatusGlyph and collapses to a single name · summary line expanding to a bordered detail box |
| `tool-call-group.tsx` | `ToolCallGroup` | Rolls up N tool calls into one "Ran N tools · Ns" line led by the shared StatusGlyph (rolled-up worst status: running > error > success), expanding via Disclosure into `ToolCallCard` row variants; `onToolClick` passthrough |
| `trace-block.tsx` | `TraceBlock` | Dashed-border archived reasoning trace — a thin skin over ThinkingProcess (`variant="dashed"`) with the shared status glyph and "Thought for …" duration; body/children content |
| `url-favicon.tsx` | `UrlFavicon` | Neutral no-network favicon tile (host monogram or globe) shared by citation/source/URL surfaces — no third-party fetch |

## components/agent-setup/

| File | Exports | Description |
|---|---|---|
| `agent-capability-matrix.tsx` | `AgentCapabilityMatrix` | Grid comparing agents (rows) vs capabilities/tools (columns) with available/limited/missing states and legend |
| `agent-card-detail.tsx` | `AgentCardDetail` | Full identity card for a single agent showing name, provider, capabilities, skills, modalities, auth, endpoint, owner |
| `agent-communication-lane.tsx` | `AgentCommunicationLane` | Message bus visualization showing request/reply pairs between agents with status and artifact |
| `agent-health-row.tsx` | `AgentHealthRow` | Agent capacity row with queue depth, active tasks, a context gauge, and a number-forward error-rate chip |
| `agent-linking-rule.tsx` | `AgentLinkingRule` | Single routing rule (capability/modality/workspace/fallback match) from source to target agent |
| `agent-registry-row.tsx` | `AgentRegistryRow` | Agent row in registry table showing name, provider, endpoint, auth, status, and last seen |
| `agent-team-builder.tsx` | `AgentTeamBuilder` | Roster builder for crew/flow/mission with member roles, responsibilities, and available agents pool |
| `handoff-approval-gate.tsx` | `HandoffApprovalGate` | Human gate before handoff begins with scope display and approve/deny/edit-scope/reroute actions |
| `handoff-contract-card.tsx` | `HandoffContractCard` | Contract summary showing who asks whom, task, expected artifact, deadline, and proof requirement |
| `multi-agent-run-group.tsx` | `MultiAgentRunGroup` | Parent run with child agent runs showing aggregate state, cost, duration, blockers |
| `permission-boundary-inspector.tsx` | `PermissionBoundaryInspector` | Permission matrix for one agent showing read/write/call/deploy/message verbs per scope with grant status |
| `role-instruction-editor.tsx` | `RoleInstructionEditor` | Read-only form displaying agent role, goal, system instruction, model, temperature, and toolset |
| `team-template-card.tsx` | `TeamTemplateCard` | Reusable team template with roles, category tag, description, and "Use template" affordance |
| `tool-assignment-panel.tsx` | `ToolAssignmentPanel` | Per-agent tool enablement list with risk badges, scopes, and toggle controls (with inheritance marker) |

## components/control-plane/

| File | Exports | Description |
|---|---|---|
| `agent-communication-graph.tsx` | `AgentCommunicationGraph`, `CommunicationGraphSample` | SVG workflow canvas showing agent/tool/human nodes and directed edges with message labels and animations |
| `agent-fleet-row.tsx` | `AgentFleetRow`, `AgentFleetCard` | Fleet roster row with model, role, mission, uptime, load gauge, tokens, cost, branch, and skills |
| `agent-memory-drawer.tsx` | `AgentMemoryDrawer` | Slide-out panel showing agent memory entries (working/persistent/scratch/skill) with search and pin/delete |
| `agent-message-handoff-card.tsx` | `AgentMessageHandoffCard` | Message between agents showing handoff kind (delegate/escalate/complete/request-help/approval) with criteria |
| `agent-process-inspector.tsx` | `AgentProcessInspector` | System process details with stack trace, CPU/memory/network gauges, and event log |
| `agent-run-checklist.tsx` | `AgentRunChecklist` | Hierarchical checklist of run steps with status icons, actor, duration, tokens, and nesting |
| `cost-attribution-row.tsx` | `CostAttributionRow` | Cost breakdown row by agent/mission/tool/customer/project with share bar and delta trend |
| `mcp-server-list.tsx` | `MCPServerList` | List of MCP servers with status, tool count, transport, reconnect/edit/remove actions |
| `mission-board-card.tsx` | `MissionBoardCard` | Kanban card for mission with title, objective, priority, status, branch, tags, assignees, progress, comments |
| `mission-board-column.tsx` | `MissionBoardColumn` | Kanban column header with WIP indicator, count, description, meta stats, and add/more actions |
| `orchestrator-delegation-card.tsx` | `OrchestratorDelegationCard` | Orchestrator plan with delegated steps showing receiver, instruction, status, result, tokens, cost |
| `permission-legend.tsx` | `PermissionLegend` | Shared legend for the permission matrices — tinted icon swatch + uppercase mono label, fed each matrix's own meta map |
| `permission-scope-map.tsx` | `PermissionScopeMap` | Matrix of scopes grouped by tier with read/write/call/deploy/message verbs and grant decision mode; groups collapse via Disclosure |
| `policy-editor.tsx` | `PolicyEditor` | Ordered rule editor for agent approval policies with drag-and-drop reordering, decision cycling, add/delete, and unsaved-changes bar |
| `resource-access-ledger.tsx` | `ResourceAccessLedger`, `ResourceAccessRow` | Audit log of resource access attempts by agents with kind (database/secret/network/file), decision, policy; sortable time column, default decision filter (controlled-with-fallback), and load-more paging |
| `scope-escalation-request.tsx` | `ScopeEscalationRequest` | Permission escalation request with agent, risk level, scope deltas, TTL, and approve/deny/always-allow |
| `session-branch-switcher.tsx` | `SessionBranchSwitcher` | Command/popover UI for switching between session branches with fork/merge/status info |
| `skills-management-panel.tsx` | `SkillsManagementPanel` | Workspace skill registry with enable/disable toggles, risk tiers, token costs, and configure links |
| `stuck-needs-input-card.tsx` | `StuckNeedsInputCard` | Agent blocker card (needs-input/blocked/permission/tool-failure/ambiguous) with question, context, options |
| `token-budget-meter.tsx` | `TokenBudgetMeter` | Token/cost budget display with spending breakdown bars, threshold warnings, and forecast hint |
| `verification-receipt.tsx` | `VerificationReceipt` | Signed verification report showing passed/failed/warning/skipped checks with signer and witnesses |

## components/monitor/

| File | Exports | Description |
|---|---|---|
| `activity-feed.tsx` | `ActivityFeedRow`, `ActivityFeedGroup`, `ActivityFeed` | Single activity event line showing agent, action verb, target, status dot, and timestamp |
| `agent-identity-chip.tsx` | `AgentIdentityChip` | Minimal agent name + role display with optional status dot or avatar, can be bordered |
| `agent-monitor-card.tsx` | `AgentMonitorCard` | Monitor grid tile showing agent run activity, progress bar, step counter, elapsed time, and last event |
| `status-legend.tsx` | `StatusLegend` | Key showing status colors and live counts; `pills` variant is filterable |

## components/memory/

| File | Exports | Description |
|---|---|---|
| `memory-cleanup-panel.tsx` | `MemoryCleanupPanel` | Panel listing memory facts flagged for cleanup (dormant, low-confidence, expired, duplicate) with purge actions |
| `memory-conflict-resolver.tsx` | `MemoryConflictResolver` | Dialog resolving conflicting memory facts with side-by-side comparison, merge/keep-both/delete options |
| `memory-diff-rollback.tsx` | `MemoryDiffRollback` | Card showing before/after values of an updated memory fact with restore capability |
| `memory-fact-card.tsx` | `MemoryFactCard` | Card displaying a stored memory fact with scope, confidence, source, timestamps, and rollback/delete actions |
| `memory-graph.tsx` | `MemoryGraph` | Graph visualization of entity and episodic memory nodes with typed relationships and selection details; composes the WorkflowCanvas interactive viewport (pan/zoom/fit-on-mount) so narrow containers pan instead of clipping |
| `memory-layer-overview.tsx` | `MemoryLayerOverview` | Grid of memory layer stats (conversation/session/user/org/agent-private) with counts and retention info |
| `memory-promotion-queue.tsx` | `MemoryPromotionQueue` | List of memory facts awaiting promotion to higher layers with approve/reject buttons; opt-in multi-select (row checkboxes, indeterminate select-all, bulk action bar) via onApproveMany/onRejectMany |
| `memory-provenance-drawer.tsx` | `MemoryProvenanceDrawer` | Drawer showing the trace of events (message/file/tool-call/approval) that created a memory fact |
| `memory-timeline.tsx` | `MemoryTimeline` | Vertical timeline of memory lifecycle events (created/reinforced/corrected/deprecated/deleted) |
| `memory-write-receipt.tsx` | `MemoryWriteReceipt` | Receipt confirming a memory write with fact, reason, target layer, and undo capability |
| `retrieved-context-inspector.tsx` | `RetrievedContextInspector` | Panel inspecting memory facts retrieved for an answer with relevance scores and token costs |
| `shared-memory-matrix.tsx` | `SharedMemoryMatrix` | Access matrix table showing which agents can read/write each memory layer |

## components/tasks/

| File | Exports | Description |
|---|---|---|
| `artifact-preview-row.tsx` | `ArtifactPreviewRow` | Dense row displaying one artifact (file/screenshot/report/patch/json/chart/link) with lifecycle state and actions |
| `artifact-stack.tsx` | `ArtifactStack` | Vertical stack container for artifact preview rows with empty state and title |
| `context-group-header.tsx` | `ContextGroupHeader` | Quiet section header grouping tasks/messages/artifacts under a session context with optional disclosure |
| `continuation-token-banner.tsx` | `ContinuationTokenBanner` | Banner showing long-running task stream state (polling/reconnecting/interrupted/resumed) with token and reconnect action |
| `dependency-graph-mini.tsx` | `DependencyGraphMini` | Compact dependency view listing typed edges (blocked-by/unlocks/parallel/retry/approval) from a focused task |
| `linked-resource-tray.tsx` | `LinkedResourceTray` | Compact tray of task-wired resources (files/tools/memory/urls/branches/tickets/terminals/browser) as glyph chips |
| `replay-fork-checkpoint-control.tsx` | `ReplayForkCheckpointControl` | LangGraph-style time-travel control for a checkpoint: replay, fork, or compare outcomes |
| `task-activity-receipt.tsx` | `TaskActivityReceipt` | Append-only log of who changed a task's state and why with actor, change type, reason, and timestamp |
| `task-envelope-card.tsx` | `TaskEnvelopeCard` | A2A-style task unit pairing routing header (ids/owner/state) with payload (input message/artifacts/metadata) |
| `task-lifecycle-row.tsx` | `TaskLifecycleRow` | Horizontal stepper showing task lifecycle (created/submitted/working/completed) with fork states |
| `task-proof-checklist.tsx` | `TaskProofChecklist` | "Definition of done" checklist of required proofs (tests/screenshot/file-path/reviewed-diff/user-approval) |
| `task-reroute-control.tsx` | `TaskRerouteControl` | Grid of four reroute actions (reassign/split/duplicate/block) for tasks not progressing as expected |

## components/board/

| File | Exports | Description |
|---|---|---|
| `assignee-stack.tsx` | `AssigneeStack` | Overlapping stack of assignee avatars with tooltip support and overflow badge |
| `board-column-frame.tsx` | `BoardColumnFrame` | Fixed-width column frame with header (title/count/dot), body slot, and footer add-card button |
| `board-priority.ts` | priority helpers | Priority constants/helpers shared by board components |
| `delete-column-dialog.tsx` | `DeleteColumnDialog` | Modal confirming column deletion with options to relocate cards to another column |
| `kanban-board.tsx` | `KanbanBoard`, `useKanbanBoardContext` | Root drag-and-drop board orchestrating columns, card moves, and overlay preview via dnd-kit |
| `kanban-card.tsx` | `KanbanCard` | Sortable kanban card showing title, id, priority, tags, branch, comments, attachments, and assignees |
| `kanban-column.tsx` | `KanbanColumn` | Draggable kanban column with inline-editable title, droppable zone, card actions, and kebab menu |
| `task-card.tsx` | `TaskCard` | Lightweight kanban card for the user's per-project board — title, optional agent/run chip + cost once handed off, hover-revealed start/delete actions; native HTML5 drag props pass through (no dnd-kit) |

## components/workflow/

| File | Exports | Description |
|---|---|---|
| `automation-trigger-row.tsx` | `AutomationTriggerRow`, `AutomationTriggerValue`, `describeCronExpression`, `parseScheduleShape`, `buildCronExpression` | One automation trigger: kind select (schedule / run finished / run failed) plus a friendly cron schedule builder (minutes/hourly/daily/weekly/monthly, custom-cron escape hatch, plain-language preview); the expression is the single source of truth |
| `workflow-canvas.tsx` | `WorkflowCanvas`, `WorkflowCanvasNavContext` | Grid-patterned canvas container with overlay slots for legend, controls, minimap, and status; opt-in `interactive` viewport adds wheel/pinch zoom, drag-pan, keyboard, and a built-in zoom/reset/fit control cluster; `initialFit` fits content on mount, and `WorkflowCanvasNavContext` (+ `WorkflowCanvasNav` type) lets nodes register for roving keyboard navigation |
| `workflow-config-panel.tsx` | `WorkflowConfigPanel`, `ConfigGroup` | Right sheet panel for configuring a workflow node with tabs, status, and type badge |
| `workflow-edge.tsx` | `WorkflowEdge` | Curved SVG edge connecting workflow nodes with optional label, arrow, animation, and tone (idle/active/warning/error/success) |
| `workflow-node.tsx` | `WorkflowNode` | Card-style workflow node with icon, status, inputs/outputs ports, and selection state; keyboard-navigable (Tab reaches nodes, arrows rove between them, Enter/Space selects) with label+status announced |

## components/workspace/

| File | Exports | Description |
|---|---|---|
| `agent-session-row.tsx` | `AgentSessionRow`, `AgentSessionRunRow` | Single session row (title, workspace, time, running state, unread badge); `AgentSessionRunRow` is the quieter child run row (ordinal label, time, status dot) shown when a session expands |
| `agent-sessions-sidebar.tsx` | `AgentSessionsSidebar` | Left rail with search, session list, and callback-gated new-session/filter/settings/help controls; optional project-grouped sessions with branch sub-rows and a 12px guide line; sessions with 2+ runs expand inline via a disclosure chevron into child run rows (controlled or internal expand state, onSelectRun); collapses to icon rail |
| `compose-with-footer.tsx` | `ComposeWithFooter` | Compose box with footer row showing project, branch, running state, and background process count |
| `new-session-button.tsx` | `NewSessionButton` | Button with plus glyph for creating a new session; thin wrapper over Button |
| `recent-session-row.tsx` | `RecentSessionRow` | Launcher row with an accessible lifecycle label, glyph/drag-handle, title/workspace, time, and status icon |
| `runtime-files-context-list.tsx` | `RuntimeFilesContextList` | Tab content listing files accessed, context sources, memory retrieved, and artifacts |
| `runtime-panel-tabs.tsx` | `RuntimePanelTabs` | Right runtime panel with Processes/Files & context/Terminal tabs by default; accepts a configurable `tabs` set (text or icon triggers); collapses to icon-only rail |
| `runtime-process-list.tsx` | `RuntimeProcessList` | Tab content showing file changes, active processes, completed tool runs, and review state |
| `runtime-section.tsx` | `RuntimeSection` | Quiet labelled grouping (uppercase caption with count) used inside runtime panel tabs |
| `runtime-terminal-panel.tsx` | `RuntimeTerminalPanel` | Tab content with terminal output, command history, and callback-gated stop/retry controls |
| `session-overview.tsx` | `SessionOverview` | Large launcher shell with named search, callback-gated new-session actions, and recent sessions list |
| `session-search.tsx` | `SessionSearch` | Named large search field for Session Overview with ⌘K shortcut hint; thin wrapper over SearchInput |
| `session-status-glyph.tsx` | `SessionStatusGlyph` | Small session lifecycle dot (recent/running/failed/archived) that is replaced by a pin glyph when pinned |
| `workspace-chat-header.tsx` | `WorkspaceChatHeader` | Center-pane header with workspace glyph, title, runtime toggle, and session dropdown menu (share/duplicate/archive/delete items render only when their handlers are wired) |

## components/sandbox/

| File | Exports | Description |
|---|---|---|
| `browser-preview.tsx` | `BrowserPreview` | Responsive preview frame with device/viewport toggle and browser chrome |
| `code-editor-pane.tsx` | `CodeEditorPane` | Read-only code display with line annotations, status, and tab strips |
| `code-relevance-annotation.tsx` | `CodeRelevanceAnnotation` | Expandable code relevance marker showing why code was highlighted (edit, test, search, etc.) |
| `diff-view.tsx` | `DiffView` | File diff display with collapsible hunks, line-level added/removed/unchanged styling |
| `file-tree.tsx` | `FileTree` | Hierarchical file/folder explorer tree with badges (modified, added, removed, conflict) |
| `generated-file-card.tsx` | `GeneratedFileCard` | Card showing generated file status, size, delta, and actions (open, diff) |
| `run-summary-card.tsx` | `RunSummaryCard` | Summary card for test/build run with outcome, duration, spend, and test counts |
| `tab-strip.tsx` | `TabStrip` | Tabbed editor interface with dirty indicators, badges, and add/close affordances |
| `terminal.tsx` | `Terminal` | Terminal emulator display with stdout/stderr/system lines, prompt, and copy button |
| `test-result-card.tsx` | `TestResultCard` | Expandable test suite results with individual test statuses and failure details |

## components/action-modals/

| File | Exports | Description |
|---|---|---|
| `action-modal.tsx` | `ActionModal`, `ActionModalBody`, `ActionModalFooter` | Modal dialog wrapper with title and footer slots; body scrolls independently |
| `cloud-empty-state-modal.tsx` | `CloudEmptyStateModal` | Empty state dialog for unconnected cloud integration with action button |
| `document-glyph.tsx` | `DocumentGlyph` | Inline icon indicator for document types (stack, people, lock, doc) |
| `file-icon.tsx` | `FileIcon` | File type badge with extension label (PDF, XLS, CSV, DOC) |
| `knowledge-attach-modal.tsx` | `KnowledgeAttachModal`, `KnowledgeAttachRow` | Multi-tab modal for attaching knowledge documents with search and filtering; rows/subtabs/breadcrumb overridable via props (defaults to the legal-playbook demo set) |
| `tabs-bar.tsx` | `TabsBar`, `TabsBarSubtabs` | Tabbed navigation bar with keyboard control and optional search/close |
| `update-project-modal.tsx` | `UpdateProjectModal` | Form modal for editing project name, instructions, and knowledge assets |
| `upload-documents-modal.tsx` | `UploadDocumentsModal` | Drag-drop file uploader modal with file list and progress |

## components/playground/

Internal scaffolding for this library's own docs pages — not product components.

| File | Exports | Description |
|---|---|---|
| `a11y-notes.tsx` | `A11yNotes` | Docs block for a demo page: keyboard map (via `Kbd`), what-is-announced list, and not-supported caveats |
| `component-directory.tsx` | `ComponentDirectory` | Searchable single-page directory of the full inventory for the components index — live filter, family chips, / shortcut, Enter opens top match |
| `component-docs-nav.tsx` | `ComponentDocsNav` | Left navigation for component library docs with grouped categories and search |
| `demo-shell.tsx` | `DemoShell` | Layout shell for demo samples with nav items, breadcrumbs, and header actions |
| `playground-shell.tsx` | `PlaygroundShell` | Outer shell for component demos with sticky header, breadcrumbs, and theme toggle |
| `props-table.tsx` | `PropsTable` | Hand-authored props reference table for a demo page, with optional multi-component grouping |
| `usage-notes.tsx` | `UsageNotes` | Docs block of do / don't guidance plus a when-to-use / when-not line |
