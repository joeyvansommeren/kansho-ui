"use client";

import * as React from "react";
import {
  Ban,
  Copy,
  Split,
  UserRoundCog,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type RerouteAction = "reassign" | "split" | "duplicate" | "block";

interface ActionMeta {
  label: string;
  description: string;
  Icon: LucideIcon;
  /** Block is the only destructive one. */
  destructive?: boolean;
}

const ACTION_META: Record<RerouteAction, ActionMeta> = {
  reassign: {
    label: "Reassign",
    description: "Hand to another agent",
    Icon: UserRoundCog,
  },
  split: {
    label: "Split",
    description: "Break into subtasks",
    Icon: Split,
  },
  duplicate: {
    label: "Duplicate",
    description: "Clone as a new task",
    Icon: Copy,
  },
  block: {
    label: "Mark blocked",
    description: "Flag and pause",
    Icon: Ban,
    destructive: true,
  },
};

export interface TaskRerouteControlProps {
  /** Which actions to offer. Order is preserved. */
  actions?: RerouteAction[];
  onAction?: (action: RerouteAction) => void;
  /** Disable the whole control, e.g. for a terminal task. */
  disabled?: boolean;
  className?: string;
}

const DEFAULT_ACTIONS: RerouteAction[] = [
  "reassign",
  "split",
  "duplicate",
  "block",
];

/**
 * The four ways to redirect a task that is not going where it should:
 * reassign to another agent, split into subtasks, duplicate, or mark blocked.
 * Rendered as a quiet button grid; the destructive `block` action carries the
 * danger tone.
 */
export function TaskRerouteControl({
  actions = DEFAULT_ACTIONS,
  onAction,
  disabled = false,
  className,
}: TaskRerouteControlProps) {
  const actionsDisabled = disabled || !onAction;
  // Columns track the action count so a two-action subset renders cards at
  // the same width as the four-action default instead of squeezing into a
  // four-column grid.
  const desktopCols =
    actions.length <= 2
      ? "sm:grid-cols-2"
      : actions.length === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-4";

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-1.5",
        desktopCols,
        className,
      )}
    >
      {actions.map((action) => {
        const meta = ACTION_META[action];
        return meta.destructive ? (
          <DestructiveGridButton
            key={action}
            meta={meta}
            disabled={actionsDisabled}
            onConfirm={() => onAction?.(action)}
          />
        ) : (
          <GridButton
            key={action}
            meta={meta}
            disabled={actionsDisabled}
            onClick={() => onAction?.(action)}
          />
        );
      })}
    </div>
  );
}

function GridButton({
  meta,
  disabled,
  onClick,
}: {
  meta: ActionMeta;
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = meta.Icon;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex flex-col items-start gap-1 rounded-lg border border-border-soft bg-surface px-3 py-2.5 text-left outline-none press-feedback hover:border-border-default hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50 disabled:pointer-events-none disabled:opacity-50"
    >
      <Icon className="h-4 w-4 text-icon-muted" strokeWidth={1.8} />
      <span className="text-[12px] font-medium text-primary">
        {meta.label}
      </span>
      <span className="text-pretty text-[10px] leading-tight text-tertiary">
        {meta.description}
      </span>
    </button>
  );
}

const RESET_MS = 4000;

function DestructiveGridButton({
  meta,
  disabled,
  onConfirm,
}: {
  meta: ActionMeta;
  disabled: boolean;
  onConfirm: () => void;
}) {
  const [armed, setArmed] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const Icon = meta.Icon;

  const reset = React.useCallback(() => {
    setArmed(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleClick = React.useCallback(() => {
    if (armed) {
      reset();
      onConfirm();
    } else {
      setArmed(true);
      timerRef.current = setTimeout(reset, RESET_MS);
    }
  }, [armed, onConfirm, reset]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape" && armed) {
        e.stopPropagation();
        reset();
      }
    },
    [armed, reset],
  );

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          // Danger tints bind the alpha-encoded danger-soft token; the focus
          // ring uses the spec's semantic danger tint (§15).
          "flex flex-col items-start gap-1 rounded-lg border bg-surface px-3 py-2.5 text-left outline-none press-feedback focus-visible:ring-2 focus-visible:ring-danger-strong/20 disabled:pointer-events-none disabled:opacity-50",
          armed
            ? "border-danger-strong bg-danger-soft animate-in fade-in duration-150"
            : "border-border-soft hover:border-danger-strong/40 hover:bg-danger-soft",
        )}
      >
        <Icon className="h-4 w-4 text-danger-strong" strokeWidth={1.8} />
        <span className="text-[12px] font-medium text-danger-strong">
          {armed ? "Confirm?" : meta.label}
        </span>
        <span className="text-pretty text-[10px] leading-tight text-tertiary">
          {armed ? "Click again to confirm" : meta.description}
        </span>
      </button>
      {/* Announce the armed state to assistive tech, since it changes in place. */}
      <span className="sr-only" aria-live="assertive">
        {armed ? "Armed. Activate again to confirm." : ""}
      </span>
    </>
  );
}
