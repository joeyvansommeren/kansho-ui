import * as React from "react";
import { Bot, GitBranch, MessageSquare, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/tag";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { CostChip } from "@/components/agent/cost-chip";
import { AssigneeStack } from "@/components/board/assignee-stack";
import { BOARD_PRIORITY_META, type BoardPriority } from "@/components/board/board-priority";
import { InteractiveContainer } from "@/components/ui/interactive-container";

export type MissionPriority = BoardPriority;

export interface MissionBoardCardData {
  id: string;
  title: string;
  /** Short body line — usually the objective in operator language. */
  objective?: string;
  status?: ToolStatus;
  priority?: MissionPriority;
  branch?: string;
  tags?: { label: string; tone?: "neutral" | "accent" | "success" | "warning" | "danger" }[];
  agent?: { name: string; model?: string };
  assignees?: { initials: string; name?: string; tone?: "neutral" | "accent" | "avatar" | "badge" }[];
  tokens?: number;
  cost?: number;
  /** Number of subtasks complete vs total. */
  progress?: { done: number; total: number };
  comments?: number;
  attachments?: number;
  updatedAt?: string;
}

export interface MissionBoardCardProps {
  mission: MissionBoardCardData;
  /**
   * `compact` (default) shows the load-bearing set — id, priority, title,
   * status, tags, progress, assignees — for dense board columns. `expanded`
   * restores the full operator layout: objective, agent, branch, spend,
   * comments, attachments, and the updated-at line.
   */
  density?: "compact" | "expanded";
  selected?: boolean;
  dragging?: boolean;
  onClick?: () => void;
  className?: string;
}

export function MissionBoardCard({
  mission,
  density = "compact",
  selected = false,
  dragging = false,
  onClick,
  className,
}: MissionBoardCardProps) {
  const expanded = density === "expanded";
  const pct = mission.progress
    ? Math.round((mission.progress.done / Math.max(1, mission.progress.total)) * 100)
    : null;

  // Tags are capped at 3 in both densities; the overflow rolls into a +n chip.
  const visibleTags = mission.tags?.slice(0, 3) ?? [];
  const extraTags = (mission.tags?.length ?? 0) - visibleTags.length;

  const hasMeta =
    !!mission.branch ||
    (typeof mission.comments === "number" && mission.comments > 0) ||
    (typeof mission.attachments === "number" && mission.attachments > 0) ||
    !!mission.tokens ||
    !!mission.cost;
  const hasAssignees = !!mission.assignees && mission.assignees.length > 0;

  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      className={cn(
        "group flex w-full flex-col gap-2 rounded-lg border bg-surface px-3 py-2.5 text-left transition-[background-color,border-color,box-shadow] duration-150",
        onClick && "cursor-grab active:cursor-grabbing",
        selected
          ? "border-accent ring-2 ring-accent/20"
          : "border-border-soft hover:border-border-default hover:bg-surface-hover",
        // shadow-elevated carries its own 1px ring — drop the border while
        // dragging so the card doesn't wear a border AND a ring (design.md §14).
        dragging && "rotate-[0.5deg] border-transparent shadow-elevated",
        className,
      )}
    >
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
              {mission.id}
            </span>
            {mission.priority && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                  BOARD_PRIORITY_META[mission.priority].chip,
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    BOARD_PRIORITY_META[mission.priority].dot,
                  )}
                />
                {BOARD_PRIORITY_META[mission.priority].label}
              </span>
            )}
            {mission.status && <StatusPill status={mission.status} />}
          </div>
          <p className="mt-1 line-clamp-2 text-balance text-[13px] font-medium leading-[18px] text-primary">
            {mission.title}
          </p>
          {expanded && mission.objective && (
            <p className="mt-0.5 line-clamp-2 text-pretty text-[11px] leading-4 text-tertiary">
              {mission.objective}
            </p>
          )}
        </div>
      </header>

      {expanded && mission.agent && (
        <div className="flex items-center gap-1.5 text-[11px] text-secondary">
          <Bot className="h-3 w-3 shrink-0" strokeWidth={1.8} />
          <span className="truncate">{mission.agent.name}</span>
          {mission.agent.model && (
            <span className="truncate font-mono text-[10px] text-tertiary">
              {mission.agent.model}
            </span>
          )}
        </div>
      )}

      {visibleTags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {visibleTags.map((t) => (
            <Tag key={t.label} tone={t.tone ?? "neutral"}>
              {t.label}
            </Tag>
          ))}
          {extraTags > 0 && <Tag tone="neutral">+{extraTags}</Tag>}
        </div>
      )}

      {pct !== null && mission.progress && (
        <div className="flex items-center gap-2">
          <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[10px] tabular-nums text-tertiary">
            {mission.progress.done}/{mission.progress.total}
          </span>
        </div>
      )}

      {((expanded && hasMeta) || hasAssignees) && (
        <footer className="flex items-center justify-between gap-2">
          {expanded && hasMeta ? (
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-tertiary">
              {mission.branch && (
                <span className="inline-flex items-center gap-1">
                  <GitBranch className="h-3 w-3" strokeWidth={1.8} />
                  <span className="font-mono">{mission.branch}</span>
                </span>
              )}
              {typeof mission.comments === "number" && mission.comments > 0 && (
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  <MessageSquare className="h-3 w-3" strokeWidth={1.8} />
                  {mission.comments}
                </span>
              )}
              {typeof mission.attachments === "number" && mission.attachments > 0 && (
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  <Paperclip className="h-3 w-3" strokeWidth={1.8} />
                  {mission.attachments}
                </span>
              )}
              {(mission.tokens || mission.cost) && (
                <CostChip tokens={mission.tokens} cost={mission.cost} />
              )}
            </div>
          ) : (
            // Empty leading slot keeps the assignee stack right-aligned when
            // meta is hidden (compact) or absent.
            <span />
          )}
          {mission.assignees && mission.assignees.length > 0 && (
            <AssigneeStack assignees={mission.assignees} />
          )}
        </footer>
      )}

      {expanded && mission.updatedAt && (
        <p className="text-[10px] tabular-nums text-tertiary">Updated {mission.updatedAt}</p>
      )}
    </InteractiveContainer>
  );
}
