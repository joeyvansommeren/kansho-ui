"use client";

import { use } from "react";
import * as React from "react";
import { Plus } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
  type Announcements,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { KanbanCard, type KanbanCardData } from "@/components/board/kanban-card";

export interface KanbanBoardProps {
  children: React.ReactNode;
  onAddColumn?: () => void;
  /** Fires when a card is dropped in a new position. */
  onCardMove?: (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
    toIndex: number,
  ) => void;
  /** Fires when a column is reordered via menu. */
  onColumnReorder?: (columnId: string, direction: "left" | "right") => void;
  /** Fires when a column is deleted. null means the column was empty. */
  onColumnDelete?: (
    columnId: string,
    cardDestinationColumnId: string | null,
  ) => void;
  /** Fires when a column is renamed. */
  onColumnRename?: (columnId: string, nextName: string) => void;
  /** Optional toolbar slot above the board (filters, search, etc). */
  toolbar?: React.ReactNode;
  /**
   * Lookup function to resolve a card by id — needed for the DragOverlay preview.
   * The board itself owns no card data, so the consumer must supply this.
   */
  findCard?: (cardId: string) => KanbanCardData | undefined;
  /**
   * Lookup function to find which column a card is currently in.
   * Returns the column id or undefined.
   */
  findCardColumn?: (cardId: string) => string | undefined;
  className?: string;
}

export function KanbanBoard({
  children,
  onAddColumn,
  onCardMove,
  toolbar,
  findCard,
  findCardColumn,
  className,
}: KanbanBoardProps) {
  const [activeId, setActiveId] = React.useState<UniqueIdentifier | null>(null);
  const [overColumnId, setOverColumnId] = React.useState<string | null>(null);
  const [overId, setOverId] = React.useState<UniqueIdentifier | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      // Space starts/commits a keyboard drag; Enter is left free so the card
      // can use it as its activate ("open") key.
      keyboardCodes: {
        start: ["Space"],
        cancel: ["Escape"],
        end: ["Space"],
      },
    }),
  );

  const activeCard = activeId && findCard ? findCard(String(activeId)) : undefined;

  // Screen-reader drag announcements. Without this, dnd-kit reads the raw card
  // id ("KAN-14"); resolving the human title via findCard makes keyboard drags
  // intelligible.
  const announcements = React.useMemo<Announcements>(() => {
    const titleOf = (id: UniqueIdentifier) =>
      findCard?.(String(id))?.title ?? String(id);
    return {
      onDragStart({ active }) {
        return `Picked up card ${titleOf(active.id)}.`;
      },
      onDragOver({ active, over }) {
        const activeTitle = titleOf(active.id);
        if (!over) return `Card ${activeTitle} is no longer over a drop target.`;
        const overCard = findCard?.(String(over.id));
        return overCard
          ? `Card ${activeTitle} is over ${overCard.title}.`
          : `Card ${activeTitle} is over a column.`;
      },
      onDragEnd({ active, over }) {
        const activeTitle = titleOf(active.id);
        if (!over) return `Card ${activeTitle} was dropped.`;
        const overCard = findCard?.(String(over.id));
        return overCard
          ? `Card ${activeTitle} was dropped over ${overCard.title}.`
          : `Card ${activeTitle} was dropped into a column.`;
      },
      onDragCancel({ active }) {
        return `Dragging card ${titleOf(active.id)} was cancelled.`;
      },
    };
  }, [findCard]);

  // Memoised so the provider keeps a stable value identity between renders —
  // an inline object would re-render every consuming column on each board render.
  const boardContextValue = React.useMemo(
    () => ({ activeId, overColumnId, overId }),
    [activeId, overColumnId, overId],
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id);
  }

  function handleDragOver(event: DragOverEvent) {
    const { over } = event;
    if (!over) {
      setOverColumnId(null);
      setOverId(null);
      return;
    }

    setOverId(over.id);

    // Determine which column we are hovering over
    const overData = over.data.current;
    if (overData?.type === "column") {
      setOverColumnId(overData.columnId as string);
    } else if (overData?.sortable) {
      // Hovering over another card — find its column
      const containerId = overData.sortable.containerId;
      // The containerId from SortableContext matches the column droppable id
      // We prefixed column droppables with "column-", so strip that
      if (typeof containerId === "string" && containerId.startsWith("column-")) {
        setOverColumnId(containerId.replace("column-", ""));
      }
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    setOverColumnId(null);
    setOverId(null);

    if (!over || !onCardMove || !findCardColumn) return;

    const cardId = String(active.id);
    const fromColumnId = findCardColumn(cardId);
    if (!fromColumnId) return;

    const overData = over.data.current;
    let toColumnId: string;
    let toIndex: number;

    if (overData?.type === "column") {
      // Dropped on an empty column droppable
      toColumnId = overData.columnId as string;
      toIndex = 0;
    } else if (overData?.sortable) {
      // Dropped on or near another card
      const containerId = String(overData.sortable.containerId);
      toColumnId = containerId.startsWith("column-")
        ? containerId.replace("column-", "")
        : containerId;
      toIndex = overData.sortable.index as number;
    } else {
      return;
    }

    // Only fire if something actually changed
    onCardMove(cardId, fromColumnId, toColumnId, toIndex);
  }

  function handleDragCancel() {
    setActiveId(null);
    setOverColumnId(null);
    setOverId(null);
  }

  return (
    <DndContext
      // A stable id keeps dnd-kit's generated aria attributes identical
      // between server and client render (avoids a hydration mismatch).
      id="kanban-board"
      accessibility={{ announcements }}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <KanbanBoardContext.Provider value={boardContextValue}>
        <div className={cn("flex h-full flex-col gap-3", className)}>
          {toolbar && (
            <div className="flex items-center gap-2 rounded-lg border border-border-soft bg-surface px-3 py-2">
              {toolbar}
            </div>
          )}
          <div className="flex flex-1 gap-3 overflow-x-auto overflow-y-hidden pb-2">
            {children}
            {onAddColumn && (
              <Button
                type="button"
                variant="ghost"
                onClick={onAddColumn}
                className="flex h-full w-[240px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-default bg-transparent text-[12px] text-tertiary hover:border-border-default/80 hover:bg-surface-hover hover:text-secondary"
              >
                <Plus className="h-4 w-4" strokeWidth={1.8} />
                Add lane
              </Button>
            )}
          </div>
        </div>
      </KanbanBoardContext.Provider>

      {/* DragOverlay: renders the visual preview card under the cursor */}
      <DragOverlay dropAnimation={null}>
        {activeCard ? <KanbanCard card={activeCard} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}

/**
 * Context for child columns to know which column is being hovered during a drag.
 */
interface KanbanBoardContextValue {
  activeId: UniqueIdentifier | null;
  overColumnId: string | null;
  /** The id of the item (card or column droppable) currently under the cursor. */
  overId: UniqueIdentifier | null;
}

const KanbanBoardContext = React.createContext<KanbanBoardContextValue>({
  activeId: null,
  overColumnId: null,
  overId: null,
});

export function useKanbanBoardContext() {
  return use(KanbanBoardContext);
}
