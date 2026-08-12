"use client";

import * as React from "react";
import { SearchX } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/shell/empty-state";
import { SessionSearch } from "./session-search";
import { NewSessionButton } from "./new-session-button";
import { RecentSessionRow } from "./recent-session-row";
import type { AgentSession } from "./workspace-types";

export interface SessionOverviewProps {
  sessions: AgentSession[];
  /** Heading above the list. */
  listLabel?: string;
  selectedId?: string;
  onSelect?: (session: AgentSession) => void;
  onNewSession?: () => void;
  className?: string;
}

/**
 * The Session Overview / launcher (Shell 4): a large search at the top with a
 * new-session button aligned right, and a recent-sessions list below. Filters
 * the list by title or workspace as the query changes and falls back to a
 * quiet no-results empty state. Composed from the other launcher primitives.
 */
export function SessionOverview({
  sessions,
  listLabel = "Recent sessions",
  selectedId,
  onSelect,
  onNewSession,
  className,
}: SessionOverviewProps) {
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.workspace.toLowerCase().includes(q),
    );
  }, [query, sessions]);

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-border-soft bg-canvas p-4",
        className,
      )}
    >
      {/* Search + new-session, top */}
      <div className="flex items-center gap-2">
        <SessionSearch
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery("")}
          className="flex-1"
        />
        {onNewSession && (
          <NewSessionButton
            size="lg"
            onClick={onNewSession}
            className="shrink-0"
          />
        )}
      </div>

      {/* List */}
      <div>
        <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-tertiary">
          {listLabel}
        </div>
        {filtered.length > 0 ? (
          <div className="flex flex-col gap-0.5">
            {/* Stable keys keep surviving rows mounted across filter changes,
                so the rise-in only plays on first appearance. Stagger capped
                at six rows (30ms steps) per the motion brief. */}
            {filtered.map((session, index) => (
              <RecentSessionRow
                key={session.id}
                session={session}
                selected={selectedId === session.id}
                onClick={onSelect ? () => onSelect(session) : undefined}
                className="animate-enter-up"
                style={{ animationDelay: `${Math.min(index, 5) * 30}ms` }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={SearchX}
            title="No sessions found"
            description={
              query.trim()
                ? `Nothing matches “${query.trim()}”. Try a different search, or start a new session.`
                : "No sessions to show yet. Start a new session to get going."
            }
            density="panel"
            primary={
              onNewSession
                ? { label: "New session", onClick: onNewSession }
                : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
