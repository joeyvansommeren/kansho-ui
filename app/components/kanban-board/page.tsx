"use client";

import * as React from "react";
import { Filter, Search, X } from "lucide-react";
import { arrayMove } from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { KanbanBoard } from "@/components/board/kanban-board";
import { KanbanColumn } from "@/components/board/kanban-column";
import {
  KanbanCard,
  type KanbanCardData,
} from "@/components/board/kanban-card";
import { DeleteColumnDialog } from "@/components/board/delete-column-dialog";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { A11yNotes } from "@/components/playground/a11y-notes";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Lane = {
  id: string;
  title: string;
  tone: "neutral" | "accent" | "success" | "warning" | "danger";
  cards: KanbanCardData[];
};

/* ------------------------------------------------------------------ */
/*  Seed data                                                          */
/* ------------------------------------------------------------------ */

const INITIAL_LANES: Lane[] = [
  {
    id: "backlog",
    title: "Backlog",
    tone: "neutral",
    cards: [
      {
        id: "M-2018",
        title: "Add eviction policy to memory store",
        tags: [{ label: "platform", tone: "accent" }],
        assignees: [{ initials: "AE", tone: "avatar" }],
        priority: "medium",
      },
      {
        id: "M-2017",
        title: "Wire braille loader into workflow compile state",
        tags: [{ label: "design" }],
        assignees: [{ initials: "AE", tone: "avatar" }],
        priority: "low",
      },
      {
        id: "M-2016",
        title: "Track per-agent token spend in audit ledger",
        tags: [
          { label: "ledger" },
          { label: "spend", tone: "warning" },
        ],
        assignees: [{ initials: "SK", tone: "accent" }],
        priority: "medium",
        comments: 1,
      },
    ],
  },
  {
    id: "running",
    title: "In progress",
    tone: "accent",
    cards: [
      {
        id: "M-2014",
        title: "Compact audit log payloads above 4KB",
        branch: "audit/m-2014",
        tags: [{ label: "ops", tone: "accent" }],
        assignees: [
          { initials: "AE", tone: "avatar" },
          { initials: "SK", tone: "accent" },
        ],
        priority: "high",
        status: "running",
        comments: 3,
      },
      {
        id: "M-2015",
        title: "Refresh embeddings for docs index",
        branch: "embed/refresh",
        tags: [{ label: "embed" }],
        assignees: [{ initials: "AE", tone: "avatar" }],
        priority: "medium",
        status: "running",
      },
    ],
  },
  {
    id: "blocked",
    title: "Blocked",
    tone: "warning",
    cards: [
      {
        id: "M-2013",
        title: "Postmortem draft — INC-218 failed migration",
        tags: [{ label: "writing" }],
        assignees: [{ initials: "SK", tone: "accent" }],
        priority: "urgent",
        status: "paused",
        comments: 7,
        attachments: 2,
      },
    ],
  },
  {
    id: "review",
    title: "Review",
    tone: "neutral",
    cards: [
      {
        id: "M-2012",
        title: "Rotate sandbox secrets and verify ledger entries",
        branch: "ops/rotate",
        tags: [{ label: "security", tone: "danger" }],
        assignees: [
          { initials: "AE", tone: "avatar" },
          { initials: "AB", tone: "badge" },
        ],
        priority: "medium",
        status: "success",
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    tone: "success",
    cards: [
      {
        id: "M-2010",
        title: "Summarise weekly intake into ops digest",
        tags: [{ label: "writing" }],
        assignees: [{ initials: "AE", tone: "avatar" }],
        priority: "low",
        status: "success",
      },
    ],
  },
];

let nextId = 200;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Page() {
  const [lanes, setLanes] = React.useState<Lane[]>(INITIAL_LANES);
  const [selected, setSelected] = React.useState<string | null>("M-2014");
  const [filtered, setFiltered] = React.useState(false);

  // Delete-column dialog state
  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null);
  const deleteTargetLane = deleteTarget
    ? lanes.find((l) => l.id === deleteTarget)
    : null;

  /* ---------------------------------------------------------------- */
  /*  Helpers                                                          */
  /* ---------------------------------------------------------------- */

  function findCard(cardId: string): KanbanCardData | undefined {
    for (const lane of lanes) {
      const card = lane.cards.find((c) => c.id === cardId);
      if (card) return card;
    }
    return undefined;
  }

  function findCardColumn(cardId: string): string | undefined {
    for (const lane of lanes) {
      if (lane.cards.some((c) => c.id === cardId)) return lane.id;
    }
    return undefined;
  }

  /* ---------------------------------------------------------------- */
  /*  Callbacks                                                        */
  /* ---------------------------------------------------------------- */

  function handleCardMove(
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
    toIndex: number,
  ) {
    setLanes((prev) => {
      const next = prev.map((l) => ({ ...l, cards: [...l.cards] }));
      const fromLane = next.find((l) => l.id === fromColumnId);
      const toLane = next.find((l) => l.id === toColumnId);
      if (!fromLane || !toLane) return prev;

      if (fromColumnId === toColumnId) {
        // Reorder within the same column
        const oldIndex = fromLane.cards.findIndex((c) => c.id === cardId);
        if (oldIndex === -1 || oldIndex === toIndex) return prev;
        fromLane.cards = arrayMove(fromLane.cards, oldIndex, toIndex);
      } else {
        // Move across columns
        const cardIndex = fromLane.cards.findIndex((c) => c.id === cardId);
        if (cardIndex === -1) return prev;
        const [card] = fromLane.cards.splice(cardIndex, 1);
        toLane.cards.splice(toIndex, 0, card);
      }

      return next;
    });
  }

  function handleColumnReorder(columnId: string, direction: "left" | "right") {
    setLanes((prev) => {
      const idx = prev.findIndex((l) => l.id === columnId);
      if (idx === -1) return prev;
      const targetIdx = direction === "left" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      return arrayMove([...prev], idx, targetIdx);
    });
  }

  function handleColumnRename(columnId: string, nextName: string) {
    setLanes((prev) =>
      prev.map((l) => (l.id === columnId ? { ...l, title: nextName } : l)),
    );
  }

  function handleColumnDeleteRequest(columnId: string) {
    setDeleteTarget(columnId);
  }

  function handleColumnDeleteConfirm(destinationColumnId: string | null) {
    if (!deleteTarget) return;

    setLanes((prev) => {
      const next = prev.map((l) => ({ ...l, cards: [...l.cards] }));
      const sourceIdx = next.findIndex((l) => l.id === deleteTarget);
      if (sourceIdx === -1) return prev;

      if (destinationColumnId) {
        const destLane = next.find((l) => l.id === destinationColumnId);
        if (destLane) {
          destLane.cards.push(...next[sourceIdx].cards);
        }
      }

      next.splice(sourceIdx, 1);
      return next;
    });

    setDeleteTarget(null);
  }

  function addLane() {
    const id = `lane-${++nextId}`;
    setLanes((prev) => [
      ...prev,
      { id, title: "New lane", tone: "neutral", cards: [] },
    ]);
  }

  function addCard(laneId: string) {
    const id = `M-${++nextId}`;
    setLanes((prev) =>
      prev.map((l) =>
        l.id === laneId
          ? {
              ...l,
              cards: [
                ...l.cards,
                { id, title: "New mission", priority: "medium" as const },
              ],
            }
          : l,
      ),
    );
  }

  const totalCards = lanes.reduce((sum, l) => sum + l.cards.length, 0);

  // Destination columns for the delete dialog (all except the one being deleted)
  const destinationOptions = lanes
    .filter((l) => l.id !== deleteTarget)
    .map((l) => ({ value: l.id, label: l.title }));

  return (
    <PlaygroundShell
      title="Kanban board"
      description="Operator's view of the mission queue. Drag cards across columns, reorder within columns, and manage columns via the kebab menu."
      breadcrumb={[{ label: "Kanban board" }]}
    >
      <Section
        title="Interactive board — drag & drop + column management"
        hint="Drag cards between columns · use kebab menu to rename, reorder, or delete columns"
      >
        <div className="h-[560px] rounded-2xl border border-border-soft bg-canvas p-3">
          <KanbanBoard
            onAddColumn={addLane}
            onCardMove={handleCardMove}
            findCard={findCard}
            findCardColumn={findCardColumn}
            toolbar={
              <>
                <div className="inline-flex items-center gap-1.5 rounded-md border border-border-soft bg-surface px-2 py-1 text-[12px] text-tertiary">
                  <Search className="h-3 w-3" strokeWidth={1.8} />
                  Search missions
                </div>
                <button
                  type="button"
                  onClick={() => setFiltered((f) => !f)}
                  className={cn(
                    "press-feedback inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[12px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                    filtered
                      ? "border-accent bg-accent-soft text-accent-strong"
                      : "border-border-soft bg-surface text-secondary hover:bg-surface-hover hover:text-primary",
                  )}
                >
                  {filtered ? (
                    <X className="h-3 w-3" strokeWidth={2} />
                  ) : (
                    <Filter className="h-3 w-3" strokeWidth={1.8} />
                  )}
                  {filtered ? "High + urgent" : "Filter"}
                </button>
                <span className="ml-auto text-[11px] text-tertiary">
                  {totalCards} missions
                </span>
              </>
            }
          >
            {lanes.map((lane, index) => {
              const display = filtered
                ? lane.cards.filter(
                    (c) => c.priority === "urgent" || c.priority === "high",
                  )
                : lane.cards;
              return (
                <KanbanColumn
                  key={lane.id}
                  id={lane.id}
                  title={lane.title}
                  tone={lane.tone}
                  count={display.length}
                  cardIds={display.map((c) => c.id)}
                  isFirst={index === 0}
                  isLast={index === lanes.length - 1}
                  onAddCard={() => addCard(lane.id)}
                  onRename={(name) => handleColumnRename(lane.id, name)}
                  onMoveLeft={() => handleColumnReorder(lane.id, "left")}
                  onMoveRight={() => handleColumnReorder(lane.id, "right")}
                  onDelete={() => handleColumnDeleteRequest(lane.id)}
                >
                  {display.map((c) => (
                    <KanbanCard
                      key={c.id}
                      card={c}
                      selected={selected === c.id}
                      onClick={() => setSelected(c.id)}
                    />
                  ))}
                </KanbanColumn>
              );
            })}
          </KanbanBoard>
        </div>

        {/* Delete column dialog */}
        <DeleteColumnDialog
          open={deleteTarget !== null}
          columnName={deleteTargetLane?.title ?? ""}
          cardCount={deleteTargetLane?.cards.length ?? 0}
          destinationColumns={destinationOptions}
          onConfirm={handleColumnDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      </Section>

      {/* Static compact preview (unchanged from original) */}
      <Section title="Compact, no toolbar" hint="Static preview — no DnD">
        <div className="h-[420px] rounded-2xl border border-border-soft bg-canvas p-3">
          <KanbanBoard>
            {INITIAL_LANES.slice(0, 3).map((lane) => (
              <KanbanColumn
                key={`c-${lane.id}`}
                id={`static-${lane.id}`}
                title={lane.title}
                tone={lane.tone}
                count={lane.cards.length}
                cardIds={lane.cards.map((c) => c.id)}
              >
                {lane.cards.map((c) => (
                  <KanbanCard key={`c-${c.id}`} card={c} />
                ))}
              </KanbanColumn>
            ))}
          </KanbanBoard>
        </div>
      </Section>

      {/* Accessibility */}
      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus to a card or the column kebab (visible on focus)." },
            { keys: "Space", action: "Lift the focused card; press again to drop it." },
            { keys: "Arrow keys", action: "Move a lifted card up, down, or across columns." },
            { keys: "Escape", action: "Cancel a lift and return the card to its origin." },
            { keys: "Enter", action: "Open the focused column's kebab menu; select an item." },
          ]}
          announces={[
            "Card lift, move target, and drop position are announced live.",
            "Column rename, reorder, and delete actions are announced.",
          ]}
          notSupported={[
            "Touch / mobile drag-and-drop — this is a desktop-first kit.",
          ]}
        />
      </Section>

      {/* Props reference */}
      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { component: "KanbanBoard", prop: "onCardMove", type: "(cardId, from, to, index) => void", description: "Fires when a card is dropped in a new position." },
            { component: "KanbanBoard", prop: "findCard", type: "(id) => CardData | undefined", description: "Resolves a card by id for the drag overlay preview." },
            { component: "KanbanBoard", prop: "findCardColumn", type: "(id) => string | undefined", description: "Returns which column a card is in (for cross-column drops)." },
            { component: "KanbanColumn", prop: "onRename", type: "(name) => void", description: "Inline rename callback." },
            { component: "KanbanColumn", prop: "onDelete", type: "() => void", description: "Opens the delete-column confirmation dialog." },
            { component: "KanbanColumn", prop: "onMoveLeft / onMoveRight", type: "() => void", description: "Reorder column via menu. Disabled at ends." },
            { component: "DeleteColumnDialog", prop: "onConfirm", type: "(destId | null) => void", description: "Returns the destination column id, or null if the column was empty." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
