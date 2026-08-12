"use client";

import * as React from "react";
import {
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";

export type RunState =
  | "idle"
  | "running"
  | "paused"
  | "needs_input"
  | "failed"
  | "complete";

export interface RunControlBarProps {
  state: RunState;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onRetry?: () => void;
  onReset?: () => void;
  className?: string;
}

const STATE_LABEL: Record<RunState, string> = {
  idle: "Idle",
  running: "Running",
  paused: "Paused",
  needs_input: "Needs input",
  failed: "Failed",
  complete: "Complete",
};

const STATE_DOT: Record<RunState, string> = {
  idle: "bg-tertiary",
  running: "bg-accent animate-pulse",
  paused: "bg-warning-fg",
  needs_input: "bg-warning-fg",
  failed: "bg-danger-strong",
  complete: "bg-success-strong",
};

export function RunControlBar({
  state,
  onStart,
  onPause,
  onResume,
  onCancel,
  onRetry,
  onReset,
  className,
}: RunControlBarProps) {
  // Start and Resume are the same Play glyph — the two never coexist, so they
  // collapse into one control that carries whichever label the current state
  // allows (idle → Start, paused/needs_input → Resume).
  const play =
    state === "idle" && onStart
      ? { tip: "Start", onClick: onStart }
      : (state === "paused" || state === "needs_input") && onResume
        ? { tip: "Resume", onClick: onResume }
        : null;
  const canPause = state === "running" && onPause;
  const canCancel =
    (state === "running" || state === "paused" || state === "needs_input") &&
    onCancel;
  const canRetry = state === "failed" && onRetry;
  const canReset = (state === "complete" || state === "failed") && onReset;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border-soft bg-surface px-1 py-1 shadow-subtle",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted/60 px-2.5 py-1 text-[11px] font-medium text-secondary">
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full transition-colors",
            STATE_DOT[state],
          )}
        />
        {STATE_LABEL[state]}
      </span>

      {/* Only the transitions valid from the current state render — no wall of
          dimmed controls, and never two identical Play glyphs side by side. */}
      {play && (
        <Ctl tip={play.tip} onClick={play.onClick}>
          <Play className="h-3.5 w-3.5" strokeWidth={2} />
        </Ctl>
      )}
      {canPause && (
        <Ctl tip="Pause" onClick={onPause}>
          <Pause className="h-3.5 w-3.5" strokeWidth={2} />
        </Ctl>
      )}
      {canCancel && (
        <Ctl tip="Cancel" onClick={onCancel}>
          <X className="h-3.5 w-3.5" strokeWidth={2} />
        </Ctl>
      )}
      {canRetry && (
        <Ctl tip="Retry" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
        </Ctl>
      )}
      {canReset && (
        <Ctl tip="Reset" onClick={onReset}>
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
        </Ctl>
      )}
    </div>
  );
}

function Ctl({
  tip,
  onClick,
  children,
}: {
  tip: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip content={tip} side="bottom">
      <button
        type="button"
        onClick={onClick}
        aria-label={tip}
        className={cn(
          // press-feedback owns the transition set (colours + transform), so
          // no second transition-property declaration is needed here.
          "grid h-7 w-7 place-items-center rounded-full text-icon-muted outline-none press-feedback",
          "hover:bg-surface-hover hover:text-icon",
          "focus-visible:ring-2 focus-visible:ring-accent/50",
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}
