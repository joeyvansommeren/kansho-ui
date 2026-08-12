import * as React from "react";
import { GitBranch } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { InteractiveContainer } from "@/components/ui/interactive-container";
import { Time } from "@/components/ui/time";

export interface SessionRowData {
  id: string;
  title: string;
  agent: string;
  status: ToolStatus;
  branch?: string;
  tokens?: string;
  cost?: string;
  duration?: string;
  /** When the session last changed. Machine-parseable values (ISO/epoch/Date)
   * tick live; freeform display strings render untouched. */
  updatedAt?: string | number | Date;
  owner?: { name: string; initials: string };
}

export interface SessionRowProps {
  session: SessionRowData;
  density?: "comfortable" | "compact";
  selected?: boolean;
  onClick?: () => void;
  trailing?: React.ReactNode;
  className?: string;
  /** Inline style pass-through — SessionList uses it to stagger entrances. */
  style?: React.CSSProperties;
}

export function SessionRow({
  session,
  density = "comfortable",
  selected = false,
  onClick,
  trailing,
  className,
  style,
}: SessionRowProps) {
  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      style={style}
      className={cn(
        "flex w-full items-center gap-3 border-b border-border-soft px-4 text-left transition-colors last:border-b-0",
        density === "compact" ? "py-2" : "py-3",
        onClick && !selected && "hover:bg-surface-hover",
        // Selection binds the alpha-encoded tint token (accent-soft), which
        // also carries the stronger dark-mode alpha for free.
        selected && "bg-accent-soft text-primary",
        className,
      )}
    >
      <StatusPill status={session.status} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="truncate text-[13px] font-medium text-primary">
            {session.title}
          </span>
          <span className="font-mono text-[11px] text-tertiary">#{session.id}</span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-tertiary">
          <span>{session.agent}</span>
          {session.branch && (
            <span className="inline-flex items-center gap-1">
              <GitBranch className="h-3 w-3" strokeWidth={1.8} />
              {session.branch}
            </span>
          )}
          {session.duration && <span className="tabular-nums">{session.duration}</span>}
          {session.tokens && <span className="tabular-nums">{session.tokens}</span>}
          {session.cost && <span className="tabular-nums">{session.cost}</span>}
        </div>
      </div>
      {session.owner && (
        <span className="hidden text-[11px] text-secondary sm:inline">
          {session.owner.name}
        </span>
      )}
      {session.updatedAt !== undefined && (
        <Time
          value={session.updatedAt}
          className="hidden text-[11px] text-tertiary md:inline"
        />
      )}
      {trailing}
    </InteractiveContainer>
  );
}

export interface SessionListProps {
  sessions: SessionRowData[];
  density?: SessionRowProps["density"];
  onSelect?: (s: SessionRowData) => void;
  selectedId?: string;
  className?: string;
  caption?: string;
}

export function SessionList({
  sessions,
  density = "comfortable",
  onSelect,
  selectedId,
  className,
  caption,
}: SessionListProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      {caption && (
        <div className="border-b border-border-soft bg-surface-hover px-4 py-2 text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
          {caption}
        </div>
      )}
      {sessions.map((s, i) => (
        <SessionRow
          key={s.id}
          session={s}
          density={density}
          selected={selectedId === s.id}
          onClick={onSelect ? () => onSelect(s) : undefined}
          // One-shot 4px rise per row; the stagger caps after six rows so a
          // long list never keeps the reader waiting. Reduced motion
          // neutralises the utility in globals.css.
          className="animate-enter-up"
          style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}
        />
      ))}
    </div>
  );
}
