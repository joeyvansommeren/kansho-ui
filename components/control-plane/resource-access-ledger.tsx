import * as React from "react";
import {
  ChevronDown,
  Database,
  FileText,
  Globe,
  KeyRound,
  Lock,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { InteractiveContainer } from "@/components/ui/interactive-container";

export type ResourceKind =
  | "database"
  | "secret"
  | "network"
  | "file"
  | "credential"
  | "scope";

export type AccessDecision = "allowed" | "denied" | "blocked" | "auto-grant" | "revoked";

export interface ResourceAccessEntry {
  id: string;
  ts: string;
  agent: { name: string; initials?: string };
  resource: { kind: ResourceKind; label: string; scope?: string };
  /** Verb the agent attempted, e.g. "read", "write", "exec". */
  action: string;
  decision: AccessDecision;
  /** Reason captured by the policy engine. */
  reason?: string;
  /** Who or what evaluated the decision. */
  policy?: string;
}

const RESOURCE_ICON: Record<ResourceKind, LucideIcon> = {
  database: Database,
  secret: KeyRound,
  network: Globe,
  file: FileText,
  credential: Lock,
  scope: ShieldCheck,
};

const DECISION_TONE: Record<AccessDecision, { label: string; bg: string; fg: string }> = {
  allowed: { label: "Allowed", bg: "bg-success-soft", fg: "text-success-strong" },
  denied: { label: "Denied", bg: "bg-danger-soft", fg: "text-danger-strong" },
  blocked: { label: "Blocked", bg: "bg-danger-soft", fg: "text-danger-strong" },
  "auto-grant": { label: "Auto-grant", bg: "bg-accent-soft", fg: "text-accent-strong" },
  revoked: { label: "Revoked", bg: "bg-warning-bg", fg: "text-warning-fg" },
};

export interface ResourceAccessRowProps {
  entry: ResourceAccessEntry;
  onInspect?: (id: string) => void;
  inspected?: boolean;
  className?: string;
}

function ResourceAccessCells({
  entry,
  as: Cell = "span",
  onInspect,
}: {
  entry: ResourceAccessEntry;
  as?: "span" | "td";
  onInspect?: (id: string) => void;
}) {
  const Icon = RESOURCE_ICON[entry.resource.kind];
  const decision = DECISION_TONE[entry.decision];
  const resource = (
    <>
      <span className="flex flex-wrap items-baseline gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-tertiary">
          {entry.action}
        </span>
        <span className="font-mono text-[12px] text-primary">{entry.resource.label}</span>
        {entry.resource.scope && (
          <span className="font-mono text-[10px] text-tertiary">{entry.resource.scope}</span>
        )}
      </span>
      {entry.reason && (
        <span className="mt-0.5 block text-pretty text-[11px] text-tertiary">{entry.reason}</span>
      )}
    </>
  );

  return (
    <>
      <Cell className="pt-0.5 font-mono text-[11px] tabular-nums text-tertiary [grid-area:time] @max-[30rem]:justify-self-end @max-[30rem]:text-right">
        {entry.ts}
      </Cell>
      <Cell className="inline-grid h-5 w-5 place-items-center self-start rounded-md bg-surface-muted text-icon-muted [grid-area:icon]">
        <Icon className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
        <span className="sr-only">{entry.resource.kind}</span>
      </Cell>
      <Cell className="min-w-0 [grid-area:main]">
        {onInspect ? (
          <button
            type="button"
            onClick={() => onInspect(entry.id)}
            className="w-full rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            aria-label={`Inspect ${entry.resource.label}`}
          >
            {resource}
          </button>
        ) : (
          resource
        )}
      </Cell>
      <Cell className="inline-flex items-center gap-1.5 pt-0.5 [grid-area:agent]">
        <AgentDot tone="blue" size="sm" />
        <span className="truncate text-[11px] text-secondary">{entry.agent.name}</span>
      </Cell>
      <Cell className="flex items-center justify-end gap-1.5 [grid-area:decision]">
        <span
          className={cn(
            "inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
            decision.bg,
            decision.fg,
          )}
        >
          {decision.label}
        </span>
        {entry.policy && (
          <span className="font-mono text-[10px] text-tertiary">{entry.policy}</span>
        )}
      </Cell>
    </>
  );
}

export function ResourceAccessRow({
  entry,
  onInspect,
  inspected = false,
  className,
}: ResourceAccessRowProps) {
  const isInteractive = !!onInspect;
  return (
    <InteractiveContainer
      onClick={isInteractive ? () => onInspect!(entry.id) : undefined}
      pressed={isInteractive ? inspected : undefined}
      className={cn(
        // The whole row is the inspect affordance when interactive, so there is
        // no separate "Inspect" column — row-click (and keyboard activation via
        // InteractiveContainer's button) covers it.
        //
        // Wide (default): a single line of five tracks, pixel-identical to
        // before. Narrow (container < 30rem): agent + decision fold onto a
        // second line under the resource, per Vitaly 221 — re-group data rather
        // than crush the 1fr column. Grid areas keep the DOM order intact so
        // reading order and the wide layout are unchanged.
        "grid w-full grid-cols-[88px_24px_1fr_128px_96px] items-start gap-3 border-b border-border-soft px-3 py-2 text-left text-[12px] last:border-b-0",
        "[grid-template-areas:'time_icon_main_agent_decision']",
        "@max-[30rem]:grid-cols-[24px_minmax(0,1fr)_auto] @max-[30rem]:gap-y-1.5 @max-[30rem]:[grid-template-areas:'icon_main_time''icon_agent_decision']",
        isInteractive && "transition-colors duration-150 hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        inspected && "bg-accent-soft",
        className,
      )}
    >
      <ResourceAccessCells entry={entry} />
    </InteractiveContainer>
  );
}

/** Column id for the sortable time header — mirrors data-table's sort grammar. */
const TIME_COLUMN_ID = "ts";

/** Decisions offered as filter pills, following StatusLegend's `pills` pattern. */
const FILTERABLE_DECISIONS: AccessDecision[] = ["allowed", "denied", "blocked"];

export interface ResourceAccessLedgerProps {
  entries: ResourceAccessEntry[];
  caption?: string;
  /**
   * Custom toolbar. When omitted, the ledger renders its default decision
   * filter (Allowed / Denied / Blocked) in the toolbar slot instead.
   */
  toolbar?: React.ReactNode;
  onInspect?: (id: string) => void;
  inspectedId?: string;
  /**
   * Active sort. The Time column is sortable; the parent owns the ordering
   * (like data-table), the ledger only renders the indicator and emits onSort.
   */
  sortBy?: { id: string; direction: "asc" | "desc" };
  onSort?: (id: string) => void;
  /**
   * Decision filter value. Controlled when provided; otherwise the ledger keeps
   * its own internal state (controlled-with-internal-fallback).
   */
  decisionFilter?: AccessDecision | null;
  onDecisionFilterChange?: (decision: AccessDecision | null) => void;
  /** Total number of matching events on the server, for the "N of M" footer. */
  totalCount?: number;
  /** Called when the "Load more" footer button is pressed. */
  onLoadMore?: () => void;
  className?: string;
  emptyLabel?: string;
}

export function ResourceAccessLedger({
  entries,
  caption,
  toolbar,
  onInspect,
  inspectedId,
  sortBy,
  onSort,
  decisionFilter,
  onDecisionFilterChange,
  totalCount,
  onLoadMore,
  className,
  emptyLabel = "No access events recorded.",
}: ResourceAccessLedgerProps) {
  // Decision filter: controlled when `decisionFilter` is passed, else internal.
  const isFilterControlled = decisionFilter !== undefined;
  const [internalFilter, setInternalFilter] = React.useState<AccessDecision | null>(null);
  const activeDecision = isFilterControlled ? decisionFilter : internalFilter;
  const setDecision = (next: AccessDecision | null) => {
    if (!isFilterControlled) setInternalFilter(next);
    onDecisionFilterChange?.(next);
  };

  // The default decision filter only stands in when no custom toolbar is given.
  const showDefaultFilter = !toolbar;
  const filterActive = showDefaultFilter || isFilterControlled;
  const visibleEntries =
    filterActive && activeDecision
      ? entries.filter((e) => e.decision === activeDecision)
      : entries;

  const sortActive = sortBy?.id === TIME_COLUMN_ID;
  // "N of M" reflects how many rows are loaded versus the server total — the
  // client-side decision filter refines the view but not this count.
  const hasMore = typeof totalCount === "number" && entries.length < totalCount;

  const decisionFilterNode = (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => setDecision(null)}
        aria-pressed={activeDecision === null}
        className={cn(
          "rounded-full border pl-2.5 pr-2 py-1 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
          activeDecision === null
            ? "border-accent bg-accent-soft text-accent-strong"
            : "border-border-soft bg-surface text-secondary hover:bg-surface-hover",
        )}
      >
        All
      </button>
      {FILTERABLE_DECISIONS.map((d) => {
        const selected = activeDecision === d;
        const count = entries.filter((e) => e.decision === d).length;
        return (
          <button
            key={d}
            type="button"
            onClick={() => setDecision(selected ? null : d)}
            aria-pressed={selected}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border pl-2.5 pr-2 py-1 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
              selected
                ? "border-accent bg-accent-soft text-primary"
                : "border-border-soft bg-surface text-secondary hover:bg-surface-hover",
            )}
          >
            {DECISION_TONE[d].label}
            <span className="tabular-nums text-tertiary">{count}</span>
          </button>
        );
      })}
    </div>
  );

  const toolbarNode = toolbar ?? decisionFilterNode;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      {(caption || toolbarNode) && (
        <header className="flex flex-wrap items-center gap-2 border-b border-border-soft bg-surface-hover px-3 py-2.5">
          {caption && (
            <h3 className="text-balance text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
              {caption}
            </h3>
          )}
          {toolbarNode && <div className="ml-auto flex items-center gap-1.5">{toolbarNode}</div>}
        </header>
      )}
      {/* @container so the rows can reflow against the panel width, not the
          viewport — a ledger in a narrow side panel folds; the same component
          at full width does not. */}
      <div className="@container max-h-[480px] overflow-y-auto">
        {/* Header row renders unconditionally so the columns stay legible even
            when the ledger (or the current filter) is empty. When the rows fold
            (container < 30rem) the per-column labels stop aligning, so the
            header collapses to just the Time sort control. */}
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption ?? "Resource access ledger"}</caption>
          <thead>
            <tr className="grid grid-cols-[88px_24px_1fr_128px_96px] gap-3 border-b border-border-soft bg-surface px-3 py-2 text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary @max-[30rem]:flex @max-[30rem]:items-center">
              <th scope="col">
                {onSort ? (
                  <button
                    type="button"
                    onClick={() => onSort(TIME_COLUMN_ID)}
                    aria-label={
                      sortActive
                        ? `Time, sorted ${sortBy.direction === "asc" ? "ascending" : "descending"}`
                        : "Sort by time"
                    }
                    className={cn(
                      "inline-flex items-center gap-1 rounded-sm outline-none transition-colors hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50",
                      sortActive && "text-secondary",
                    )}
                  >
                    Time
                    {/* One chevron that rotates for direction, matching data-table. */}
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "h-3 w-3 shrink-0 transition-[transform,opacity] duration-150 ease-swap motion-reduce:transition-none",
                        sortActive ? "opacity-100" : "opacity-40",
                        sortActive && sortBy.direction === "asc" && "rotate-180",
                      )}
                      strokeWidth={2}
                    />
                  </button>
                ) : (
                  "Time"
                )}
              </th>
              <th scope="col" className="@max-[30rem]:hidden">
                <span className="sr-only">Resource type</span>
              </th>
              <th
                scope="col"
                aria-label="Action and resource"
                className="@max-[30rem]:hidden"
              >
                Action · resource
              </th>
              <th scope="col" className="@max-[30rem]:hidden">
                Agent
              </th>
              <th scope="col" className="text-right @max-[30rem]:hidden">
                Decision
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleEntries.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-6 text-center text-pretty text-[12px] text-tertiary"
                >
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              visibleEntries.map((entry) => (
                <tr
                  key={entry.id}
                  className={cn(
                    "grid w-full grid-cols-[88px_24px_1fr_128px_96px] items-start gap-3 border-b border-border-soft px-3 py-2 text-left text-[12px] last:border-b-0",
                    "[grid-template-areas:'time_icon_main_agent_decision']",
                    "@max-[30rem]:grid-cols-[24px_minmax(0,1fr)_auto] @max-[30rem]:gap-y-1.5 @max-[30rem]:[grid-template-areas:'icon_main_time''icon_agent_decision']",
                    onInspect && "transition-colors duration-150 hover:bg-surface-hover",
                    inspectedId === entry.id && "bg-accent-soft",
                  )}
                >
                  <ResourceAccessCells entry={entry} as="td" onInspect={onInspect} />
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {hasMore && (
        <div className="flex items-center justify-between gap-2 border-t border-border-soft bg-surface px-3 py-2 text-[11px] text-tertiary">
          <span className="tabular-nums">
            Showing {entries.length} of {totalCount}
          </span>
          {onLoadMore && (
            <button
              type="button"
              onClick={onLoadMore}
              className="rounded-sm px-2 py-1 text-[11px] font-medium text-accent outline-none transition-colors hover:bg-surface-hover hover:text-accent-strong focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              Load more
            </button>
          )}
        </div>
      )}
    </div>
  );
}
