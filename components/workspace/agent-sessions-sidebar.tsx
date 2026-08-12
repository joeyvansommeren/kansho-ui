"use client";

import * as React from "react";
import {
  FolderGit2,
  GitBranch,
  HelpCircle,
  ListFilter,
  PenSquare,
  Plus,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip } from "@/components/ui/tooltip";
import { SearchInput } from "@/components/inputs/search-input";
import {
  Disclosure,
  DisclosureContent,
  DisclosureTrigger,
} from "@/components/ui/disclosure";
import { AgentSessionRow, AgentSessionRunRow } from "./agent-session-row";
import type { AgentSession, SessionRun } from "./workspace-types";

/** A session nests its runs once it carries two or more. */
function isNestable(session: AgentSession): boolean {
  return (session.runs?.length ?? 0) >= 2;
}

/**
 * ≥40px effective hit target on a 28px rail icon button (brief: hit areas).
 * The rail's gap-3 (12px) keeps adjacent extended targets from overlapping.
 */
const RAIL_HIT_AREA =
  "relative before:absolute before:-inset-1.5 before:content-['']";

/** A project group of sessions for the rail's grouped layout. */
export interface SessionGroup {
  id: string;
  project: { name: string; icon?: LucideIcon };
  /** Optional worktree/branch shown as a sub-row beneath the project. */
  branch?: string;
  sessions: AgentSession[];
}

function sessionMatches(session: AgentSession, query: string): boolean {
  if (!query) return true;
  return (
    session.title.toLowerCase().includes(query) ||
    session.workspace.toLowerCase().includes(query)
  );
}

export interface AgentSessionsSidebarProps {
  sessions: AgentSession[];
  /**
   * Optional project-grouped sessions. When provided, the list body renders
   * project header rows (with an optional branch sub-row) and indents each
   * group's sessions 12px under a 1px guide line. The flat `sessions` prop keeps
   * working when `groups` is omitted; search filters either shape.
   */
  groups?: SessionGroup[];
  selectedId?: string;
  onSelect?: (session: AgentSession) => void;
  /**
   * Currently-selected run id, highlighting a child run row. A session needs
   * two or more `runs` for its run rows to appear (see `AgentSession.runs`).
   */
  selectedRunId?: string;
  /** Selecting a specific run row. The parent session is passed for context. */
  onSelectRun?: (session: AgentSession, run: SessionRun) => void;
  /**
   * Controlled set of expanded session ids. When omitted the rail manages its
   * own expand state; pass this (with `onToggleExpand`) to lift it — e.g. so a
   * consumer can persist or coordinate which sessions are open.
   */
  expandedIds?: string[];
  /** Initial expanded session ids for the uncontrolled case. */
  defaultExpandedIds?: string[];
  /** Fires whenever a session's run disclosure toggles. */
  onToggleExpand?: (sessionId: string, expanded: boolean) => void;
  onNewSession?: () => void;
  /** Wire the all-sessions filter pill. When omitted, the filter is not rendered. */
  onFilter?: () => void;
  /** Wire the footer Settings button. When omitted, the button is not rendered. */
  onSettings?: () => void;
  /** Wire the footer Help button. When omitted, the button is not rendered. */
  onHelp?: () => void;
  /** Render as an icon-only rail. */
  collapsed?: boolean;
  /** Label for the all-sessions filter pill. */
  filterLabel?: string;
  className?: string;
}

interface SessionEntryProps {
  session: AgentSession;
  /** Reserve a chevron column so titles align even when this row has no runs. */
  reserveChevron: boolean;
  selected: boolean;
  selectedRunId?: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onSelect?: () => void;
  onSelectRun?: (run: SessionRun) => void;
}

/**
 * One session in the list. When the list has nesting (`reserveChevron`), the
 * row gains a leading chevron column: a disclosure toggle for sessions with two
 * or more runs, or an empty spacer otherwise so every title stays aligned.
 * Expanding reveals the child run rows beneath, under a guide line. With no
 * nesting anywhere in the list the row renders exactly as before — so existing
 * flat and grouped usage is untouched.
 */
function SessionEntry({
  session,
  reserveChevron,
  selected,
  selectedRunId,
  expanded,
  onToggleExpand,
  onSelect,
  onSelectRun,
}: SessionEntryProps) {
  const row = (
    <AgentSessionRow
      session={session}
      selected={selected}
      onClick={onSelect}
      className="flex-1"
    />
  );

  if (!reserveChevron) return row;

  if (!isNestable(session)) {
    // Hold the chevron's space so this title aligns with nested siblings.
    return (
      <div className="flex items-start gap-0.5">
        <span aria-hidden className="mt-2.5 h-5 w-5 shrink-0" />
        {row}
      </div>
    );
  }

  const runs = session.runs ?? [];

  return (
    <Disclosure open={expanded} onOpenChange={onToggleExpand}>
      <div className="flex items-start gap-0.5">
        <DisclosureTrigger
          className="mt-2.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-icon-muted transition-colors hover:bg-surface-hover hover:text-secondary"
          chevronClassName="duration-200 ease-in-out-strong"
        >
          {/* Stable accessible name; the toggle's aria-expanded conveys open/closed
              state, so the label itself must not change between expand and collapse. */}
          <span className="sr-only">Runs for {session.title}</span>
        </DisclosureTrigger>
        {row}
      </div>
      <DisclosureContent className="ml-8 mt-0.5 flex flex-col gap-0.5 border-l border-border-soft pl-1.5">
        {/* Enter-only: rows rise in on expand; collapse unmounts them instantly
            (the tests assert content absence — mount semantics must not change). */}
        {runs.map((run, index) => (
          <AgentSessionRunRow
            key={run.id}
            run={run}
            ordinal={index + 1}
            selected={selectedRunId === run.id}
            onClick={onSelectRun ? () => onSelectRun(run) : undefined}
            className="animate-enter-up"
            style={{ animationDelay: `${Math.min(index, 5) * 30}ms` }}
          />
        ))}
      </DisclosureContent>
    </Disclosure>
  );
}

/**
 * Left rail for the agent workspace: a new-session action, search, an
 * "all sessions" filter, the session list, and settings/help pinned bottom.
 * Collapses to an icon-only rail when `collapsed`.
 */
export function AgentSessionsSidebar({
  sessions,
  groups,
  selectedId,
  onSelect,
  selectedRunId,
  onSelectRun,
  expandedIds,
  defaultExpandedIds,
  onToggleExpand,
  onNewSession,
  onFilter,
  onSettings,
  onHelp,
  collapsed = false,
  filterLabel = "All sessions",
  className,
}: AgentSessionsSidebarProps) {
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return sessions.filter((s) => sessionMatches(s, q));
  }, [query, sessions]);

  // Only reserve the chevron column when a visible session actually nests, so a
  // list with no runs looks identical to before.
  const flatHasNesting = React.useMemo(
    () => filtered.some(isNestable),
    [filtered],
  );

  const visibleGroups = React.useMemo(() => {
    if (!groups) return undefined;
    const q = query.trim().toLowerCase();
    return groups
      .map((group) => ({
        ...group,
        sessions: group.sessions.filter((s) => sessionMatches(s, q)),
      }))
      .filter((group) => group.sessions.length > 0 || !q);
  }, [groups, query]);

  // Expand state: controlled when `expandedIds` is supplied, otherwise the rail
  // keeps its own set. Mirrors the controlled/uncontrolled split of <Disclosure>.
  const isExpandControlled = expandedIds !== undefined;
  const [internalExpanded, setInternalExpanded] = React.useState<Set<string>>(
    () => new Set(defaultExpandedIds),
  );
  const expandedSet = React.useMemo(
    () => (isExpandControlled ? new Set(expandedIds) : internalExpanded),
    [isExpandControlled, expandedIds, internalExpanded],
  );
  const toggleExpand = React.useCallback(
    (sessionId: string) => {
      const next = !expandedSet.has(sessionId);
      if (!isExpandControlled) {
        setInternalExpanded((prev) => {
          const copy = new Set(prev);
          if (next) copy.add(sessionId);
          else copy.delete(sessionId);
          return copy;
        });
      }
      onToggleExpand?.(sessionId, next);
    },
    [expandedSet, isExpandControlled, onToggleExpand],
  );

  if (collapsed) {
    return (
      <nav
        aria-label="Sessions"
        className={cn(
          "flex h-full w-14 flex-col items-center gap-3 border-r border-border-soft bg-sidebar py-3",
          className,
        )}
      >
        {onNewSession && (
          <Tooltip content="New session" side="right">
            <IconButton
              aria-label="New session"
              onClick={onNewSession}
              className={RAIL_HIT_AREA}
            >
              <PenSquare />
            </IconButton>
          </Tooltip>
        )}
        {onFilter && (
          <Tooltip content={filterLabel} side="right">
            <IconButton
              aria-label={filterLabel}
              onClick={onFilter}
              className={RAIL_HIT_AREA}
            >
              <ListFilter />
            </IconButton>
          </Tooltip>
        )}
        {(onHelp || onSettings) && (
          <div className="mt-auto flex flex-col items-center gap-3">
            {onHelp && (
              <Tooltip content="Help" side="right">
                <IconButton
                  aria-label="Help"
                  onClick={onHelp}
                  className={RAIL_HIT_AREA}
                >
                  <HelpCircle />
                </IconButton>
              </Tooltip>
            )}
            {onSettings && (
              <Tooltip content="Settings" side="right">
                <IconButton
                  aria-label="Settings"
                  onClick={onSettings}
                  className={RAIL_HIT_AREA}
                >
                  <Settings />
                </IconButton>
              </Tooltip>
            )}
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Sessions"
      className={cn(
        "flex h-full w-64 flex-col border-r border-border-soft bg-sidebar",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 px-3 pb-2 pt-3">
        <span className="text-[12px] font-semibold text-primary">Sessions</span>
        {onNewSession && (
          <Button size="xs" variant="primary" onClick={onNewSession}>
            <Plus className="h-3 w-3" strokeWidth={2.4} />
            New
          </Button>
        )}
      </div>

      <div className="px-3 pb-2">
        <SearchInput
          aria-label="Search sessions"
          size="sm"
          placeholder="Search sessions"
          // §15 focus: the border joins the ring in shifting to the accent.
          className="bg-surface focus-within:border-accent"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery("")}
        />
      </div>

      {onFilter && (
        <div className="px-3 pb-1">
          <Button
            size="xs"
            variant="ghost"
            className="text-secondary hover:text-primary"
            onClick={onFilter}
          >
            <ListFilter className="h-3 w-3" strokeWidth={1.8} />
            {filterLabel}
          </Button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-2 py-1">
        {visibleGroups ? (
          <div className="flex flex-col gap-3">
            {visibleGroups.map((group) => {
              const ProjectIcon = group.project.icon ?? FolderGit2;
              const groupHasNesting = group.sessions.some(isNestable);
              return (
                <div key={group.id} className="flex flex-col">
                  <div className="flex items-center gap-1.5 px-2 py-1">
                    <ProjectIcon
                      className="h-4 w-4 shrink-0 text-tertiary"
                      strokeWidth={1.8}
                    />
                    <span className="truncate text-[13px] font-medium text-primary">
                      {group.project.name}
                    </span>
                  </div>
                  {group.branch && (
                    <div className="flex items-center gap-1.5 pb-1 pl-[30px] pr-2 text-tertiary">
                      <GitBranch className="h-3 w-3 shrink-0" strokeWidth={1.8} />
                      <span className="truncate text-[12px]">{group.branch}</span>
                    </div>
                  )}
                  {/* Sessions indent 12px under a 1px guide line aligned to the project icon.
                      Skip the guide line entirely for an empty group so no line dangles. */}
                  {group.sessions.length > 0 && (
                    <div className="ml-4 flex flex-col gap-0.5 border-l border-border-soft pl-3">
                      {group.sessions.map((session) => (
                        <SessionEntry
                          key={session.id}
                          session={session}
                          reserveChevron={groupHasNesting}
                          selected={selectedId === session.id}
                          selectedRunId={selectedRunId}
                          expanded={expandedSet.has(session.id)}
                          onToggleExpand={() => toggleExpand(session.id)}
                          onSelect={onSelect ? () => onSelect(session) : undefined}
                          onSelectRun={
                            onSelectRun
                              ? (run) => onSelectRun(session, run)
                              : undefined
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {filtered.map((session) => (
              <SessionEntry
                key={session.id}
                session={session}
                reserveChevron={flatHasNesting}
                selected={selectedId === session.id}
                selectedRunId={selectedRunId}
                expanded={expandedSet.has(session.id)}
                onToggleExpand={() => toggleExpand(session.id)}
                onSelect={onSelect ? () => onSelect(session) : undefined}
                onSelectRun={
                  onSelectRun ? (run) => onSelectRun(session, run) : undefined
                }
              />
            ))}
          </div>
        )}
      </div>

      {(onSettings || onHelp) && (
        <div className="flex items-center gap-1 border-t border-border-soft px-3 py-2">
          {onSettings && (
            <Tooltip content="Settings">
              <IconButton aria-label="Settings" onClick={onSettings}>
                <Settings />
              </IconButton>
            </Tooltip>
          )}
          {onHelp && (
            <Tooltip content="Help">
              <IconButton aria-label="Help" onClick={onHelp}>
                <HelpCircle />
              </IconButton>
            </Tooltip>
          )}
        </div>
      )}
    </nav>
  );
}
