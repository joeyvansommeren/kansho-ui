"use client";

import * as React from "react";
import {
  GripVertical,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
} from "lucide-react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
  type Announcements,
  type ScreenReaderInstructions,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { ScopeChip, type ScopeChipTone } from "@/components/ui/scope-chip";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PolicyDecision = "allow" | "ask" | "deny";
export type PolicyRuleAction = "write_file" | "run_command";

export interface PolicyRule {
  id: string;
  action?: PolicyRuleAction;
  scopeGlob?: string;
  decision: PolicyDecision;
}

export interface PolicyEditorProps {
  /** Last-saved rules (source of truth from the consumer). */
  rules: PolicyRule[];
  /** Called with the full working copy when the user clicks Save. */
  onSave: (rules: PolicyRule[]) => void | Promise<void>;
  /** Optional — fires on every working-copy mutation. */
  onChange?: (rules: PolicyRule[]) => void;
  /** Disables Save while a save is in flight. */
  saving?: boolean;
  className?: string;
}

// A rule in the working copy may carry a transient tombstone marker. Deletion
// mutates a *draft* here — nothing is destroyed until Save — so we keep the
// rule in place as an undoable absence rather than removing it outright.
interface WorkingRule extends PolicyRule {
  deleted?: boolean;
  /** Ordinal the rule showed at the moment it was tombstoned (stays stable). */
  deletedOrdinal?: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const DECISION_CYCLE: PolicyDecision[] = ["allow", "ask", "deny"];
const ACTION_CYCLE: Array<PolicyRuleAction | undefined> = [
  undefined,
  "write_file",
  "run_command",
];

const DECISION_TONE: Record<PolicyDecision, ScopeChipTone> = {
  allow: "allowed",
  ask: "scoped",
  deny: "denied",
};

function nextDecision(current: PolicyDecision): PolicyDecision {
  const idx = DECISION_CYCLE.indexOf(current);
  return DECISION_CYCLE[(idx + 1) % DECISION_CYCLE.length];
}

function nextAction(
  current: PolicyRuleAction | undefined,
): PolicyRuleAction | undefined {
  const idx = ACTION_CYCLE.indexOf(current);
  return ACTION_CYCLE[(idx + 1) % ACTION_CYCLE.length];
}

function rulesEqual(a: PolicyRule[], b: PolicyRule[]): boolean {
  if (a.length !== b.length) return false;
  return a.every(
    (rule, i) =>
      rule.id === b[i].id &&
      rule.action === b[i].action &&
      rule.scopeGlob === b[i].scopeGlob &&
      rule.decision === b[i].decision,
  );
}

/** Live rules only, stripped of tombstone bookkeeping — the effective policy. */
function liveRules(working: WorkingRule[]): PolicyRule[] {
  return working
    .filter((r) => !r.deleted)
    .map((r) => ({
      id: r.id,
      action: r.action,
      scopeGlob: r.scopeGlob,
      decision: r.decision,
    }));
}

// Precompute live ordinals outside render scope: tombstones neither consume an
// ordinal nor break the sequence of the rules that remain (they get 0, unused).
function withRenderOrdinals(
  working: WorkingRule[],
): Array<{ rule: WorkingRule; ordinal: number }> {
  let ordinal = 0;
  return working.map((rule) => {
    if (rule.deleted) return { rule, ordinal: 0 };
    ordinal += 1;
    return { rule, ordinal };
  });
}

function ruleSummary(rule: PolicyRule): string {
  const actionLabel = rule.action ?? "any";
  const scopeLabel = rule.scopeGlob || "*";
  return `${actionLabel} ${scopeLabel} · ${rule.decision}`;
}

let _idCounter = 0;
function generateId(): string {
  _idCounter += 1;
  return `rule-${Date.now()}-${_idCounter}`;
}

const SCREEN_READER_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    "To reorder, press Space to lift the rule, use the arrow keys to move it, then Space to drop. Press Escape to cancel.",
};

// ---------------------------------------------------------------------------
// Sortable row
// ---------------------------------------------------------------------------

interface PolicyRuleRowProps {
  rule: PolicyRule;
  /** 1-based position among live (non-deleted) rules. */
  ordinal: number;
  /** Count of live rules — bounds the move controls. */
  liveTotal: number;
  onDecisionChange: (id: string) => void;
  onActionChange: (id: string) => void;
  onScopeGlobChange: (id: string, value: string) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  deleteRef?: React.Ref<HTMLButtonElement>;
  overlay?: boolean;
}

function PolicyRuleRow({
  rule,
  ordinal,
  liveTotal,
  onDecisionChange,
  onActionChange,
  onScopeGlobChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  deleteRef,
  overlay = false,
}: PolicyRuleRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rule.id, disabled: overlay });

  const style: React.CSSProperties = overlay
    ? {}
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  const actionLabel = rule.action ?? "any";
  const scopeLabel = rule.scopeGlob || "*";

  return (
    // Native <li> carries the listitem role implicitly; its display comes from
    // the `grid` class, so swapping the tag changes no rendering.
    <li
      ref={overlay ? undefined : setNodeRef}
      style={style}
      className={cn(
        "grid w-full grid-cols-[18px_24px_1fr_auto_28px_56px] items-center gap-2 border-b border-border-soft px-3 py-1.5 text-[12px] last:border-b-0",
        isDragging && "opacity-40",
        overlay && "rounded-md border border-border-soft bg-surface shadow-md",
      )}
      aria-label={`Rule ${ordinal}: ${actionLabel} ${scopeLabel} — ${rule.decision}`}
    >
      {/* Precedence ordinal — first match wins, so order is meaning */}
      <span className="text-right font-mono text-[10px] tabular-nums text-tertiary">
        {ordinal}
      </span>

      {/* Drag handle */}
      <button
        type="button"
        className="inline-grid h-6 w-6 cursor-grab place-items-center rounded-sm text-icon-muted outline-none transition-colors hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50 active:cursor-grabbing"
        aria-label={`Drag to reorder rule ${ordinal}`}
        {...(overlay ? {} : { ...attributes, ...listeners })}
      >
        <GripVertical className="h-3.5 w-3.5" strokeWidth={2} />
      </button>

      {/* Action (click-to-cycle) + scope glob (inline input) */}
      <span className="flex min-w-0 items-center gap-1 font-mono text-[11px] text-secondary">
        <button
          type="button"
          onClick={() => onActionChange(rule.id)}
          className="inline-flex shrink-0 items-center gap-0.5 rounded-sm px-1 py-0.5 font-medium text-primary outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50"
          aria-label={`Action: ${actionLabel}. Click to change.`}
        >
          {actionLabel}
          {/* At-rest cue: this text is a cycling control, not a label. */}
          <ChevronsUpDown
            className="h-2.5 w-2.5 text-tertiary"
            strokeWidth={2}
            aria-hidden
          />
        </button>
        <span className="text-tertiary" aria-hidden>
          ·
        </span>
        <input
          type="text"
          value={rule.scopeGlob ?? ""}
          onChange={(e) => onScopeGlobChange(rule.id, e.target.value)}
          placeholder="*"
          aria-label={`Scope glob for rule ${ordinal}`}
          className="min-w-0 flex-1 truncate rounded-sm border-none bg-transparent px-1 py-0.5 font-mono text-[11px] text-secondary outline-none transition-colors placeholder:text-tertiary hover:bg-surface-hover focus:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50"
        />
      </span>

      {/* Decision chip — click to cycle */}
      <button
        type="button"
        onClick={() => onDecisionChange(rule.id)}
        className="inline-flex items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        aria-label={`Decision: ${rule.decision}. Click to change.`}
      >
        <ScopeChip scope={rule.decision} tone={DECISION_TONE[rule.decision]} />
        <ChevronsUpDown
          className="h-2.5 w-2.5 shrink-0 text-tertiary"
          strokeWidth={2}
          aria-hidden
        />
      </button>

      {/* Delete */}
      <IconButton
        ref={deleteRef}
        aria-label={`Delete rule ${ordinal}`}
        onClick={() => onDelete(rule.id)}
        className="h-6 w-6 text-icon-muted hover:text-danger-strong [&_svg]:h-3.5 [&_svg]:w-3.5"
      >
        <Trash2 strokeWidth={2} />
      </IconButton>

      {/* Keyboard move controls */}
      <span className="inline-flex gap-0.5">
        <IconButton
          aria-label={`Move rule ${ordinal} up`}
          onClick={() => onMoveUp(rule.id)}
          disabled={ordinal === 1}
          className="h-5 w-5 [&_svg]:h-3 [&_svg]:w-3"
        >
          <ChevronUp strokeWidth={2.4} />
        </IconButton>
        <IconButton
          aria-label={`Move rule ${ordinal} down`}
          onClick={() => onMoveDown(rule.id)}
          disabled={ordinal === liveTotal}
          className="h-5 w-5 [&_svg]:h-3 [&_svg]:w-3"
        >
          <ChevronDown strokeWidth={2.4} />
        </IconButton>
      </span>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Tombstone row (a deleted rule, awaiting Undo)
// ---------------------------------------------------------------------------

interface PolicyTombstoneRowProps {
  rule: WorkingRule;
  onUndo: (id: string) => void;
}

function PolicyTombstoneRow({ rule, onUndo }: PolicyTombstoneRowProps) {
  const ordinal = rule.deletedOrdinal;
  return (
    // <li> keeps the parent <ul>'s content model valid; the explicit
    // role="group" still overrides listitem semantics, exactly as before.
    <li
      className="flex min-h-[1.5rem] items-center gap-2 border-b border-border-soft px-3 py-1.5 text-[12px] text-tertiary last:border-b-0"
      role="group"
      aria-label={`Rule ${ordinal} deleted`}
    >
      <span className="min-w-0 flex-1 truncate">
        {`Rule ${ordinal} deleted — `}
        <span className="font-mono text-[11px]">{ruleSummary(rule)}</span>
      </span>
      <button
        type="button"
        onClick={() => onUndo(rule.id)}
        className="shrink-0 rounded-sm px-1 py-0.5 text-[11px] font-medium text-accent outline-none transition-colors hover:bg-surface-hover hover:text-accent-strong focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        Undo
      </button>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Static overlay row (rendered in DragOverlay without sortable hooks)
// ---------------------------------------------------------------------------

function PolicyRuleOverlay({ rule }: { rule: PolicyRule }) {
  const actionLabel = rule.action ?? "any";
  const scopeLabel = rule.scopeGlob || "*";

  return (
    <div
      className="grid w-full grid-cols-[18px_24px_1fr_auto_28px_56px] items-center gap-2 rounded-md border border-border-soft bg-surface px-3 py-1.5 text-[12px] shadow-md"
      aria-hidden
    >
      <span />
      <span className="inline-grid h-6 w-6 place-items-center text-icon-muted">
        <GripVertical className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
      <span className="min-w-0 truncate font-mono text-[11px] text-secondary">
        <span className="font-medium text-primary">{actionLabel}</span>
        {" · "}
        <span>{scopeLabel}</span>
      </span>
      <ScopeChip scope={rule.decision} tone={DECISION_TONE[rule.decision]} />
      <span />
      <span />
    </div>
  );
}

// ---------------------------------------------------------------------------
// PolicyEditor
// ---------------------------------------------------------------------------

export function PolicyEditor({
  rules,
  onSave,
  onChange,
  saving = false,
  className,
}: PolicyEditorProps) {
  const [working, setWorking] = React.useState<WorkingRule[]>(rules);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  // Single polite live region: narrates cycling, deletion and undo, since a
  // label change on the focused control is unreliably announced on its own.
  const [announcement, setAnnouncement] = React.useState("");

  // After Undo, return focus to the restored row's delete control.
  const pendingFocusId = React.useRef<string | null>(null);

  // Re-seed working copy when saved rules change identity (e.g. after save completes).
  const prevRulesRef = React.useRef(rules);
  React.useEffect(() => {
    if (!rulesEqual(prevRulesRef.current, rules)) {
      setWorking(rules);
      prevRulesRef.current = rules;
    }
  }, [rules]);

  // A lone tombstone (nothing else changed) still counts as dirty.
  const isDirty = !rulesEqual(liveRules(working), rules);

  const update = React.useCallback(
    (next: WorkingRule[]) => {
      setWorking(next);
      onChange?.(liveRules(next));
    },
    [onChange],
  );

  // --- Mutations ---

  const handleDecisionChange = React.useCallback(
    (id: string) => {
      let nextValue: PolicyDecision | undefined;
      update(
        working.map((r) => {
          if (r.id !== id) return r;
          nextValue = nextDecision(r.decision);
          return { ...r, decision: nextValue };
        }),
      );
      if (nextValue) setAnnouncement(`Decision: ${nextValue}`);
    },
    [working, update],
  );

  const handleActionChange = React.useCallback(
    (id: string) => {
      let nextValue: PolicyRuleAction | undefined;
      let changed = false;
      update(
        working.map((r) => {
          if (r.id !== id) return r;
          nextValue = nextAction(r.action);
          changed = true;
          return { ...r, action: nextValue };
        }),
      );
      if (changed) setAnnouncement(`Action: ${nextValue ?? "any"}`);
    },
    [working, update],
  );

  const handleScopeGlobChange = React.useCallback(
    (id: string, value: string) => {
      update(
        working.map((r) =>
          r.id === id
            ? { ...r, scopeGlob: value.length > 0 ? value : undefined }
            : r,
        ),
      );
    },
    [working, update],
  );

  const handleDelete = React.useCallback(
    (id: string) => {
      const live = working.filter((r) => !r.deleted);
      const ordinal = live.findIndex((r) => r.id === id) + 1;
      update(
        working.map((r) =>
          r.id === id ? { ...r, deleted: true, deletedOrdinal: ordinal } : r,
        ),
      );
      setAnnouncement(`Rule ${ordinal} deleted. Undo available.`);
    },
    [working, update],
  );

  const handleUndo = React.useCallback(
    (id: string) => {
      const target = working.find((r) => r.id === id);
      const ordinal = target?.deletedOrdinal;
      pendingFocusId.current = id;
      update(
        working.map((r) =>
          r.id === id
            ? { ...r, deleted: false, deletedOrdinal: undefined }
            : r,
        ),
      );
      setAnnouncement(`Rule ${ordinal} restored.`);
    },
    [working, update],
  );

  // Reorder among live rules only; tombstones stay anchored in place.
  const reorderLive = React.useCallback(
    (fromId: string, toId: string): WorkingRule[] => {
      const live = working.filter((r) => !r.deleted);
      const from = live.findIndex((r) => r.id === fromId);
      const to = live.findIndex((r) => r.id === toId);
      if (from < 0 || to < 0) return working;
      const reordered = arrayMove(live, from, to);
      let li = 0;
      return working.map((r) => (r.deleted ? r : reordered[li++]));
    },
    [working],
  );

  const handleMoveUp = React.useCallback(
    (id: string) => {
      const live = working.filter((r) => !r.deleted);
      const pos = live.findIndex((r) => r.id === id);
      if (pos <= 0) return;
      update(reorderLive(id, live[pos - 1].id));
    },
    [working, update, reorderLive],
  );

  const handleMoveDown = React.useCallback(
    (id: string) => {
      const live = working.filter((r) => !r.deleted);
      const pos = live.findIndex((r) => r.id === id);
      if (pos < 0 || pos >= live.length - 1) return;
      update(reorderLive(id, live[pos + 1].id));
    },
    [working, update, reorderLive],
  );

  const handleAdd = React.useCallback(() => {
    const newRule: WorkingRule = {
      id: generateId(),
      action: "run_command",
      decision: "ask",
    };
    update([...working, newRule]);
  }, [working, update]);

  const handleSave = React.useCallback(() => {
    // Save drops tombstones and persists the remaining rules.
    const live = liveRules(working);
    setWorking(live);
    onSave(live);
  }, [onSave, working]);

  const handleDiscard = React.useCallback(() => {
    setWorking(rules);
    onChange?.(rules);
    setAnnouncement("Changes discarded");
  }, [rules, onChange]);

  // --- DnD ---

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Narrate drag/keyboard reorder — without this dnd-kit reads the raw id.
  const announcements = React.useMemo<Announcements>(() => {
    const describe = (id: string | number) => {
      const live = working.filter((r) => !r.deleted);
      const rule = live.find((r) => r.id === String(id));
      const total = live.length;
      const position = live.findIndex((r) => r.id === String(id)) + 1;
      return { summary: rule ? ruleSummary(rule) : String(id), total, position };
    };
    const positionOf = (id: string | number) => {
      const live = working.filter((r) => !r.deleted);
      return {
        position: live.findIndex((r) => r.id === String(id)) + 1,
        total: live.length,
      };
    };
    return {
      onDragStart({ active }) {
        const { summary, position, total } = describe(active.id);
        return `Picked up rule ${summary}. Position ${position} of ${total}.`;
      },
      onDragOver({ active, over }) {
        const { summary } = describe(active.id);
        if (!over) return `Rule ${summary} is no longer over a drop target.`;
        const { position, total } = positionOf(over.id);
        return `Rule ${summary} moved to position ${position} of ${total}.`;
      },
      onDragEnd({ active, over }) {
        const { summary } = describe(active.id);
        if (!over) return `Rule ${summary} dropped.`;
        const { position, total } = positionOf(over.id);
        return `Rule ${summary} dropped at position ${position} of ${total}.`;
      },
      onDragCancel({ active }) {
        const { summary } = describe(active.id);
        return `Reordering cancelled. Rule ${summary} returned to its place.`;
      },
    };
  }, [working]);

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      setActiveId(null);
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      update(reorderLive(String(active.id), String(over.id)));
    },
    [update, reorderLive],
  );

  const activeRule = activeId
    ? working.find((r) => r.id === activeId && !r.deleted)
    : undefined;

  const liveTotal = working.filter((r) => !r.deleted).length;
  // Reuse liveRules so the definition of a "live" rule stays in one place.
  const sortableIds = liveRules(working).map((r) => r.id);
  const renderRows = withRenderOrdinals(working);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border-soft bg-surface",
        className,
      )}
    >
      {/* Live region — polite, off-screen, one per editor. */}
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-soft bg-surface-hover px-3 py-1.5">
        <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
          Approval rules · first match wins
        </span>
        <Button
          variant="ghost"
          size="xs"
          onClick={handleAdd}
          className="gap-1 text-accent"
        >
          <Plus className="h-3 w-3" strokeWidth={2.4} />
          Add rule
        </Button>
      </div>

      {/* Rule list */}
      {working.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 px-3 py-8 text-center text-[12px] text-tertiary">
          <span className="text-pretty">No rules defined. All actions will require approval.</span>
          <button
            type="button"
            onClick={handleAdd}
            className="mt-1 rounded-sm px-2 py-1 text-[11px] font-medium text-accent outline-none transition-colors hover:bg-surface-hover hover:text-accent-strong focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            Add first rule
          </button>
        </div>
      ) : (
        <DndContext
          id="policy-editor"
          accessibility={{
            announcements,
            screenReaderInstructions: SCREEN_READER_INSTRUCTIONS,
          }}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e) => setActiveId(String(e.active.id))}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <SortableContext
            items={sortableIds}
            strategy={verticalListSortingStrategy}
          >
            {/* Native <ul> — preflight zeroes its margin/padding/list-style,
                so it renders identically to the old role="list" div. */}
            <ul aria-label="Policy rules">
              {renderRows.map(({ rule, ordinal }) => {
                if (rule.deleted) {
                  return (
                    <PolicyTombstoneRow
                      key={rule.id}
                      rule={rule}
                      onUndo={handleUndo}
                    />
                  );
                }
                return (
                  <PolicyRuleRow
                    key={rule.id}
                    rule={rule}
                    ordinal={ordinal}
                    liveTotal={liveTotal}
                    onDecisionChange={handleDecisionChange}
                    onActionChange={handleActionChange}
                    onScopeGlobChange={handleScopeGlobChange}
                    onDelete={handleDelete}
                    onMoveUp={handleMoveUp}
                    onMoveDown={handleMoveDown}
                    deleteRef={(el) => {
                      if (el && pendingFocusId.current === rule.id) {
                        el.focus();
                        pendingFocusId.current = null;
                      }
                    }}
                  />
                );
              })}
            </ul>
          </SortableContext>
          <DragOverlay>
            {activeRule ? (
              <PolicyRuleOverlay rule={activeRule} />
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {/* Unsaved changes bar */}
      {isDirty && (
        <div
          role="status"
          className="animate-enter-up flex items-center justify-between border-t border-border-soft bg-surface-hover px-3 py-2"
        >
          <span className="text-[11px] font-medium text-secondary">
            Unsaved changes
          </span>
          <span className="inline-flex gap-2">
            <Button
              variant="ghost"
              size="xs"
              onClick={handleDiscard}
              disabled={saving}
            >
              Discard
            </Button>
            <Button
              variant="primary"
              size="xs"
              onClick={handleSave}
              loading={saving}
              disabled={saving}
            >
              Save
            </Button>
          </span>
        </div>
      )}
    </div>
  );
}
