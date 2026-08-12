"use client";

import * as React from "react";
import { X } from "lucide-react";
import { KanbanColumn } from "@/components/board/kanban-column";
import { KanbanCard, type KanbanCardData } from "@/components/board/kanban-card";
import { DeleteColumnDialog } from "@/components/board/delete-column-dialog";
import { Toaster, useToast } from "@/components/surfaces/toast";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const CARDS: KanbanCardData[] = [
  {
    id: "M-2014",
    title: "Compact audit log payloads above 4KB",
    branch: "audit/m-2014",
    tags: [{ label: "ops", tone: "accent" }],
    assignees: [{ initials: "AE", tone: "avatar" }],
    priority: "high",
    status: "running",
    comments: 3,
  },
  {
    id: "M-2013",
    title: "Postmortem draft — INC-218 failed migration",
    tags: [{ label: "writing" }],
    assignees: [{ initials: "SK", tone: "accent" }],
    priority: "urgent",
    status: "paused",
    comments: 7,
  },
  {
    id: "M-2012",
    title: "Rotate sandbox secrets",
    branch: "ops/rotate",
    tags: [{ label: "security", tone: "danger" }],
    assignees: [{ initials: "AE", tone: "avatar" }],
    priority: "medium",
    status: "success",
  },
];

type ToneKey = "backlog" | "inprogress" | "blocked" | "failed" | "done";

export default function Page() {
  const [counts, setCounts] = React.useState<Record<ToneKey, number>>({
    backlog: 4,
    inprogress: 2,
    blocked: 1,
    failed: 1,
    done: 3,
  });
  const [dropCount, setDropCount] = React.useState(CARDS.length);
  const [lastAction, setLastAction] = React.useState("none");

  const addCard = (key: ToneKey) =>
    setCounts((prev) => ({ ...prev, [key]: prev[key] + 1 }));

  return (
    <Toaster>
    <PlaygroundShell
      title="Kanban column"
      description="A vertical stack of cards with a title row, count badge, kebab menu, and an Add-card footer."
      breadcrumb={[{ label: "Kanban column" }]}
    >
      <Section title="Tone variants" hint="Add card increments the count">
        <div className="flex gap-3 overflow-x-auto pb-1">
          <KanbanColumn
            id="backlog"
            title="Backlog"
            count={counts.backlog}
            tone="neutral"
            cardIds={CARDS.slice(0, 2).map((c) => c.id)}
            onAddCard={() => addCard("backlog")}
          >
            {CARDS.slice(0, 2).map((c) => (
              <KanbanCard key={c.id} card={c} />
            ))}
          </KanbanColumn>
          <KanbanColumn
            id="inprogress"
            title="In progress"
            count={counts.inprogress}
            tone="accent"
            hint="2 running"
            cardIds={CARDS.slice(0, 2).map((c) => `a-${c.id}`)}
            onAddCard={() => addCard("inprogress")}
          >
            {CARDS.slice(0, 2).map((c) => (
              <KanbanCard key={`a-${c.id}`} card={{ ...c, id: `a-${c.id}` }} />
            ))}
          </KanbanColumn>
          <KanbanColumn
            id="blocked"
            title="Blocked"
            count={counts.blocked}
            tone="warning"
            cardIds={["b-M-2013"]}
            onAddCard={() => addCard("blocked")}
            onDelete={() => setLastAction("Blocked lane delete requested")}
            onRename={(name) => setLastAction(`Renamed to "${name}"`)}
          >
            <KanbanCard card={{ ...CARDS[1], id: "b-M-2013" }} />
          </KanbanColumn>
          <KanbanColumn
            id="failed"
            title="Failed"
            count={counts.failed}
            tone="danger"
            cardIds={["f-M-2014"]}
            onAddCard={() => addCard("failed")}
            onDelete={() => setLastAction("Failed lane delete requested")}
            onRename={(name) => setLastAction(`Renamed to "${name}"`)}
          >
            <KanbanCard card={{ ...CARDS[0], id: "f-M-2014", status: "error", priority: "urgent" }} />
          </KanbanColumn>
          <KanbanColumn
            id="done"
            title="Done"
            count={counts.done}
            tone="success"
            cardIds={["d-M-2012"]}
            onAddCard={() => addCard("done")}
            onDelete={() => setLastAction("Done lane delete requested")}
            onRename={(name) => setLastAction(`Renamed to "${name}"`)}
          >
            <KanbanCard card={{ ...CARDS[2], id: "d-M-2012" }} />
          </KanbanColumn>
        </div>
        <p className="mt-2 text-[11px] text-tertiary">
          Demo action: <span className="font-mono text-secondary">{lastAction}</span>
        </p>
      </Section>

      <Section title="Drop target highlight" hint="Columns glow during drag-over">
        <div className="flex h-[360px] gap-3">
          <KanbanColumn
            id="progress-demo"
            title="In progress"
            count={dropCount}
            tone="accent"
            cardIds={CARDS.map((c) => `dt-${c.id}`)}
            onAddCard={() => setDropCount((n) => n + 1)}
          >
            {CARDS.map((c) => (
              <KanbanCard key={`dt-${c.id}`} card={{ ...c, id: `dt-${c.id}` }} />
            ))}
          </KanbanColumn>
          <KanbanColumn
            id="review-demo"
            title="Review"
            count={0}
            tone="neutral"
            cardIds={[]}
            isDropTarget
          >
            <p className="px-2 py-6 text-center text-[11px] text-tertiary">
              Drop a card here
            </p>
          </KanbanColumn>
        </div>
      </Section>

      <DeleteGrammarsDemo />
    </PlaygroundShell>
    </Toaster>
  );
}

/**
 * Two delete grammars side by side (Vitaly: Confirm vs. Undo):
 * a frequent, reversible card delete uses an undo toast; a structural,
 * higher-impact column delete keeps its pre-confirm DeleteColumnDialog.
 */
function DeleteGrammarsDemo() {
  const { toast } = useToast();
  const [cards, setCards] = React.useState(CARDS);
  const [columnGone, setColumnGone] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const deleteCard = (id: string) => {
    const index = cards.findIndex((c) => c.id === id);
    if (index < 0) return;
    const removed = cards[index];
    setCards((current) => current.filter((c) => c.id !== id));
    toast({
      tone: "neutral",
      title: `Card removed — ${removed.id}`,
      action: {
        label: "Undo",
        onClick: () =>
          setCards((current) => {
            const next = [...current];
            next.splice(Math.min(index, next.length), 0, removed);
            return next;
          }),
      },
    });
  };

  return (
    <Section
      title="Delete grammars"
      hint="Card delete is frequent and reversible → undo toast. Column delete is structural → pre-confirm dialog."
    >
      <div className="flex gap-3">
        {!columnGone ? (
          <KanbanColumn
            id="delete-demo"
            title="Triage"
            count={cards.length}
            tone="neutral"
            cardIds={cards.map((c) => c.id)}
            onDelete={() => setDialogOpen(true)}
          >
            {cards.map((c) => (
              <div key={c.id} className="group/card relative">
                <KanbanCard card={c} />
                <button
                  type="button"
                  onClick={() => deleteCard(c.id)}
                  aria-label={`Remove ${c.id}`}
                  className="press-feedback absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-sm text-tertiary opacity-0 outline-none transition-opacity before:absolute before:-inset-1 hover:bg-surface-hover hover:text-danger-strong focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent/50 group-hover/card:opacity-100"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </div>
            ))}
          </KanbanColumn>
        ) : (
          <div className="flex w-[280px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border-soft px-4 py-10 text-center">
            <p className="text-[12px] text-tertiary">Column deleted after confirmation.</p>
            <button
              type="button"
              onClick={() => setColumnGone(false)}
              className="text-[12px] font-medium text-accent hover:underline"
            >
              Restore column
            </button>
          </div>
        )}
      </div>

      <DeleteColumnDialog
        open={dialogOpen}
        columnName="Triage"
        cardCount={cards.length}
        destinationColumns={[
          { value: "backlog", label: "Backlog" },
          { value: "done", label: "Done" },
        ]}
        onConfirm={() => {
          setDialogOpen(false);
          setColumnGone(true);
        }}
        onCancel={() => setDialogOpen(false)}
      />
    </Section>
  );
}
