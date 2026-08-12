"use client";

import * as React from "react";
import { MoreHorizontal, ArrowLeft, ArrowRight, Pencil, Trash2 } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import {
  BoardColumnFrame,
  type BoardColumnTone,
} from "@/components/board/board-column-frame";
import { useKanbanBoardContext } from "@/components/board/kanban-board";

export type KanbanColumnTone = BoardColumnTone;

export interface KanbanColumnProps {
  id: string;
  title: string;
  count?: number;
  tone?: KanbanColumnTone;
  hint?: string;
  children: React.ReactNode;
  /** Ordered card ids for the sortable context. */
  cardIds: string[];
  onAddCard?: () => void;
  /** When set, the column body receives a drop-zone tint during cross-column drag. */
  isDropTarget?: boolean;
  /** Position flags for disabling move-left / move-right menu items. */
  isFirst?: boolean;
  isLast?: boolean;
  /** Column management callbacks. */
  onRename?: (nextName: string) => void;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  onDelete?: () => void;
  width?: number;
  className?: string;
}

export function KanbanColumn({
  id,
  title,
  count,
  tone = "neutral",
  hint,
  children,
  cardIds,
  onAddCard,
  isDropTarget = false,
  isFirst = false,
  isLast = false,
  onRename,
  onMoveLeft,
  onMoveRight,
  onDelete,
  width = 300,
  className,
}: KanbanColumnProps) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(title);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Droppable zone so cards can land in empty columns
  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `column-${id}`,
    data: { type: "column", columnId: id },
  });

  const showDropTint = isDropTarget || isOver;

  // --- Drop indicator line ---
  const { activeId, overId } = useKanbanBoardContext();
  const isDragActive = activeId !== null;

  // Compute the insertion index within THIS column (or -1 if not applicable).
  let insertionIndex = -1;
  if (isDragActive && showDropTint && overId != null) {
    const overIdStr = String(overId);
    // If hovering over the column droppable itself, insert at end
    if (overIdStr === `column-${id}`) {
      insertionIndex = cardIds.length;
    } else {
      // If hovering over a card in this column, insert before it
      const cardIndex = cardIds.indexOf(overIdStr);
      if (cardIndex !== -1) {
        insertionIndex = cardIndex;
      }
    }
  }

  // Kebab menu visibility: show on column hover or when focused inside the header
  const hasMenu = onRename || onMoveLeft || onMoveRight || onDelete;

  function startRename() {
    setDraft(title);
    setEditing(true);
    // Focus the input after React re-renders
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function commitRename() {
    const trimmed = draft.trim();
    if (trimmed.length === 0) {
      // Revert silently on empty
      setDraft(title);
    } else if (trimmed !== title) {
      onRename?.(trimmed);
    }
    setEditing(false);
  }

  function cancelRename() {
    setDraft(title);
    setEditing(false);
  }

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      commitRename();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelRename();
    }
  }

  return (
    <BoardColumnFrame
      title={title}
      tone={tone}
      count={count}
      hint={hint}
      width={width}
      className={cn("group/column", className)}
      onAddCard={onAddCard}
      addLabel="Add card"
      addAriaLabel={`Add card in ${title}`}
      // Droppable body so cards can land in empty columns; the drop tint keeps
      // the same base classes the frame already applies.
      bodyRef={setDroppableRef}
      bodyClassName={cn(
        "transition-colors duration-150",
        showDropTint && "rounded-md bg-surface-hover/50",
      )}
      titleNode={
        editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onInputKey}
            onBlur={commitRename}
            aria-label="Column name"
            className="h-5 min-w-0 flex-1 rounded-sm border border-border-default bg-surface px-1 text-[12px] font-semibold uppercase tracking-[0.06em] text-secondary outline-none transition-[border-color,box-shadow] duration-150 focus:border-accent focus:ring-2 focus:ring-accent/50"
          />
        ) : (
          <h3 className="min-w-0 flex-1 truncate text-[12px] font-semibold uppercase tracking-[0.06em] text-secondary">
            {title}
          </h3>
        )
      }
      headerExtra={
        hasMenu ? (
          // Kebab menu — revealed on column hover or keyboard focus
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label={`${title} column actions`}
                aria-haspopup="menu"
                className="relative inline-grid h-6 w-6 place-items-center rounded-md text-icon-muted outline-none opacity-0 transition-[background-color,color,opacity] duration-150 before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover hover:text-icon focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent/50 group-hover/column:opacity-100"
              >
                <MoreHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            </DropdownMenu.Trigger>
            {/* Menu motion (fade + zoom from the trigger, 150ms in / 100ms
                out) comes from the DropdownMenu.Content base — no override. */}
            <DropdownMenu.Content align="end">
              {onRename && (
                <DropdownMenu.Item onSelect={startRename}>
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Rename
                </DropdownMenu.Item>
              )}
              {onMoveLeft && (
                <DropdownMenu.Item onSelect={onMoveLeft} disabled={isFirst}>
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Move left
                </DropdownMenu.Item>
              )}
              {onMoveRight && (
                <DropdownMenu.Item onSelect={onMoveRight} disabled={isLast}>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Move right
                </DropdownMenu.Item>
              )}
              {onDelete && (
                <>
                  <DropdownMenu.Separator />
                  <DropdownMenu.Item destructive onSelect={onDelete}>
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Delete column
                  </DropdownMenu.Item>
                </>
              )}
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        ) : undefined
      }
    >
      <SortableContext
        id={`column-${id}`}
        items={cardIds}
        strategy={verticalListSortingStrategy}
      >
        {(() => {
          if (insertionIndex < 0) return children;

          const items = React.Children.toArray(children);
          const line = (
            <div
              key="__drop-indicator"
              className="h-0.5 shrink-0 rounded-full bg-accent"
              aria-hidden="true"
            />
          );

          if (insertionIndex >= items.length) {
            return <>{items}{line}</>;
          }

          const result: React.ReactNode[] = [];
          for (let i = 0; i < items.length; i++) {
            if (i === insertionIndex) result.push(line);
            result.push(items[i]);
          }
          return result;
        })()}
      </SortableContext>
    </BoardColumnFrame>
  );
}
