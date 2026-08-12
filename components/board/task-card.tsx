"use client";

import * as React from "react";
import { Bot, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CostChip } from "@/components/agent/cost-chip";

export interface TaskCardProps {
  /** The card's title — "what needs doing". Rendered as a text node (never HTML). */
  title: string;
  /** The agent/run label shown once the card is handed to an agent (e.g. "claude").
   *  Its presence flips the card from "hand-off available" to "linked". */
  agentLabel?: string;
  /** Live cost of the linked run, shown as a CostChip beside the agent label. */
  tokens?: number;
  /** Live USD cost of the linked run. */
  cost?: number;
  /** Selected (e.g. the open run's card). Draws the accent ring. */
  selected?: boolean;
  /** Open the linked run. When set the whole card is a keyboard-operable button. */
  onClick?: () => void;
  /** Hand the card to an agent ("Start agent run"). Shown as a hover/focus action
   *  while the card is unlinked (no agentLabel). */
  onStartAgent?: () => void;
  /** Remove the card. Shown as a hover/focus action when provided. */
  onDelete?: () => void;
  /** Native HTML5 drag flag — the board sets this so a card can be dragged between
   *  columns (the Kanban board's dnd approach; no dnd-kit dependency). */
  draggable?: boolean;
  onDragStart?: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd?: (event: React.DragEvent<HTMLDivElement>) => void;
  className?: string;
}

// A hover/focus action button (start / delete) — stops propagation so it never
// triggers the card's onClick or begins a drag. Captures nothing from render,
// so it lives at module scope instead of being reallocated per render.
const stop = (e: React.MouseEvent) => {
  e.stopPropagation();
};

/**
 * TaskCard — the atom of the per-project kanban. Deliberately lightweight: a title,
 * an optional agent/run chip with cost once linked, and hover-revealed actions
 * (start an agent run, delete). Presentational and prop-driven; drag-and-drop is the
 * consumer's (native HTML5 drag props pass straight through), so this card carries no
 * dnd-kit coupling — unlike the heavier operator-board KanbanCard.
 */
export function TaskCard({
  title,
  agentLabel,
  tokens,
  cost,
  selected = false,
  onClick,
  onStartAgent,
  onDelete,
  draggable,
  onDragStart,
  onDragEnd,
  className,
}: TaskCardProps) {
  const interactive = !!onClick;
  const linked = typeof agentLabel === "string" && agentLabel.length > 0;
  const hasCost = typeof tokens === "number" || typeof cost === "number";

  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-pressed={interactive && selected ? true : undefined}
      onClick={onClick}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "group flex w-full flex-col gap-2 rounded-lg border bg-surface px-3 py-2.5 text-left outline-none transition-[background-color,border-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-accent/50",
        draggable && "cursor-grab active:cursor-grabbing",
        selected
          ? "border-accent ring-2 ring-accent/20"
          : "border-border-soft hover:border-border-default hover:bg-surface-hover",
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 text-pretty text-[13px] font-medium leading-[18px] text-primary">
          {title}
        </p>
        {onDelete && (
          <button
            type="button"
            aria-label="Delete task"
            onClick={(e) => {
              stop(e);
              onDelete();
            }}
            // Hidden until the card is hovered or the button itself is focused, so a
            // quiet board isn't peppered with delete affordances.
            className="-mr-1 -mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded text-icon-muted opacity-0 outline-none transition-opacity hover:bg-surface-hover hover:text-icon focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent/50 group-hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        )}
      </div>

      {/* Footer: the agent/run chip + cost once linked, or the hand-off action while
          unlinked. Nothing renders when the card is a plain backlog note with no
          onStartAgent wired. */}
      {(linked || (onStartAgent && !linked)) && (
        <div className="flex items-center justify-between gap-2">
          {linked ? (
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent-strong">
                <Bot className="h-2.5 w-2.5 shrink-0" strokeWidth={2.2} />
                <span className="truncate">{agentLabel}</span>
              </span>
              {hasCost && <CostChip tokens={tokens} cost={cost} variant="muted" />}
            </div>
          ) : (
            <span />
          )}
          {onStartAgent && !linked && (
            <button
              type="button"
              onClick={(e) => {
                stop(e);
                onStartAgent();
              }}
              // Quiet until hover/focus, like the delete action.
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-tertiary opacity-0 outline-none transition-opacity hover:bg-surface-hover hover:text-secondary focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent/50 group-hover:opacity-100"
            >
              <Play className="h-3 w-3" strokeWidth={2} />
              Start agent run
            </button>
          )}
        </div>
      )}
    </div>
  );
}
