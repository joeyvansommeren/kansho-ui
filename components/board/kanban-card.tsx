"use client";

import * as React from "react";
import { GitBranch, MessageSquare, Paperclip } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/tag";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { AssigneeStack } from "@/components/board/assignee-stack";
import { BOARD_PRIORITY_META, type BoardPriority } from "@/components/board/board-priority";

export type KanbanPriority = BoardPriority;

export interface KanbanCardAssignee {
  initials: string;
  name?: string;
  tone?: "neutral" | "accent" | "avatar" | "badge";
}

export interface KanbanCardData {
  id: string;
  title: string;
  branch?: string;
  tags?: { label: string; tone?: "neutral" | "accent" | "success" | "warning" | "danger" }[];
  assignees?: KanbanCardAssignee[];
  status?: ToolStatus;
  priority?: KanbanPriority;
  comments?: number;
  attachments?: number;
}

export interface KanbanCardProps {
  card: KanbanCardData;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  /** When true, renders a static card (no sortable behaviour). Used inside DragOverlay. */
  overlay?: boolean;
}

/**
 * Inner card rendering — shared by both the in-place sortable card and the DragOverlay preview.
 */
function KanbanCardInner({
  card,
  selected = false,
  isDragging = false,
  isOverlay = false,
  nested = false,
  onClick,
  className,
}: {
  card: KanbanCardData;
  selected?: boolean;
  isDragging?: boolean;
  isOverlay?: boolean;
  /** True when rendered inside the sortable wrapper, which is already the
      card's single interactive element — the inner div must not add a second
      nested role="button". */
  nested?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const interactive = !!onClick && !nested;
  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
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
      aria-pressed={interactive && selected ? true : undefined}
      className={cn(
        "group flex w-full flex-col gap-2 rounded-lg border bg-surface px-3 py-2.5 text-left outline-none transition-[background-color,border-color,box-shadow,opacity] duration-150 focus-visible:ring-2 focus-visible:ring-accent/50",
        onClick && "cursor-grab active:cursor-grabbing",
        selected
          ? "border-accent ring-2 ring-accent/20"
          : "border-border-soft hover:border-border-default hover:bg-surface-hover",
        // In-place placeholder while dragging: ghosted out
        isDragging && !isOverlay && "opacity-30",
        // Overlay (the card under the cursor): opaque, floating on
        // shadow-elevated. Its 1px ring replaces the border — never both (§14).
        isOverlay && "border-transparent shadow-elevated",
        className,
      )}
    >
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
              {card.id}
            </span>
            {card.priority && (
              <span
                className={cn(
                  // §12 chip geometry: pill, 11px/500, 6px currentColor dot
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4",
                  BOARD_PRIORITY_META[card.priority].chip,
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    BOARD_PRIORITY_META[card.priority].dot,
                  )}
                />
                {BOARD_PRIORITY_META[card.priority].label}
              </span>
            )}
            {card.status && <StatusPill status={card.status} />}
          </div>
          <p className="mt-1 line-clamp-2 text-pretty text-[13px] font-medium leading-[18px] text-primary">
            {card.title}
          </p>
        </div>
      </header>

      {card.tags && card.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {card.tags.map((t) => (
            <Tag key={t.label} tone={t.tone ?? "neutral"}>
              {t.label}
            </Tag>
          ))}
        </div>
      )}

      <footer className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] text-tertiary">
          {card.branch && (
            <span className="inline-flex items-center gap-1">
              <GitBranch className="h-3 w-3" strokeWidth={1.8} />
              <span className="font-mono">{card.branch}</span>
            </span>
          )}
          {typeof card.comments === "number" && card.comments > 0 && (
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <MessageSquare className="h-3 w-3" strokeWidth={1.8} />
              {card.comments}
            </span>
          )}
          {typeof card.attachments === "number" && card.attachments > 0 && (
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <Paperclip className="h-3 w-3" strokeWidth={1.8} />
              {card.attachments}
            </span>
          )}
        </div>
        {card.assignees && card.assignees.length > 0 && (
          <AssigneeStack assignees={card.assignees} />
        )}
      </footer>
    </div>
  );
}

/**
 * Sortable kanban card — wraps in useSortable for drag-and-drop.
 * When `overlay` is true, renders a static card (for use inside DragOverlay).
 */
export function KanbanCard({
  card,
  selected = false,
  onClick,
  className,
  overlay = false,
}: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", card },
    disabled: overlay,
  });

  // Overlay cards are rendered without sortable positioning
  if (overlay) {
    return (
      <KanbanCardInner
        card={card}
        selected={selected}
        isOverlay
        className={className}
      />
    );
  }

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      // dnd-kit's attributes make THIS div focusable (tabIndex + role), so
      // the spec focus ring lives here — the inner card never receives focus.
      className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      // dnd-kit's attributes make this the card's interactive element
      // (role="button"); name it after the card so screen readers hear the
      // title, not a concatenation of tags and counts.
      aria-label={card.title}
      aria-pressed={onClick && selected ? true : undefined}
      // Enter opens the card; everything else (incl. Space) falls through to
      // dnd-kit's keyboard-drag listener, which this prop would otherwise
      // overwrite since it's declared after {...listeners}.
      onKeyDown={(e) => {
        if (e.key === "Enter" && onClick) {
          e.preventDefault();
          onClick();
          return;
        }
        (
          listeners?.onKeyDown as
            | ((event: React.KeyboardEvent) => void)
            | undefined
        )?.(e);
      }}
    >
      <KanbanCardInner
        card={card}
        selected={selected}
        isDragging={isDragging}
        nested
        onClick={onClick}
        className={className}
      />
    </div>
  );
}
