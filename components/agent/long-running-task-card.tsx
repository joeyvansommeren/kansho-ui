"use client";

import * as React from "react";
import { Bell, Minimize2, Pause, RotateCcw, Square, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusGlyph } from "./status-glyph";
import { StatusPill, type ToolStatus } from "./status-pill";

export interface LongRunningTaskCardProps {
  title: string;
  description?: string;
  status: ToolStatus;
  elapsed: string;
  eta?: string;
  progress?: number; // 0..1 — omit for indeterminate
  lastUpdate?: string;
  lastUpdateAt?: string;
  onPause?: () => void;
  onCancel?: () => void;
  onDetach?: () => void;
  onNotify?: () => void;
  /** Shown only when status is "error" — re-runs the task. */
  onRetry?: () => void;
  /** Shown only when status is "error" — clears the failed task. */
  onDismiss?: () => void;
  notifyEnabled?: boolean;
  className?: string;
}

export function LongRunningTaskCard({
  title,
  description,
  status,
  elapsed,
  eta,
  progress,
  lastUpdate,
  lastUpdateAt,
  onPause,
  onCancel,
  onDetach,
  onNotify,
  onRetry,
  onDismiss,
  notifyEnabled = false,
  className,
}: LongRunningTaskCardProps) {
  const indeterminate = typeof progress !== "number";
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, progress * 100));

  return (
    <div
      className={cn(
        "rounded-lg bg-surface p-4 shadow-card",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        {/* The shared reasoning/status glyph: a real spinner while running, a
            settled tick/cross/pause otherwise — a completed task no longer
            looks hung. Status is named in text by the StatusPill beside the
            title, so the glyph itself is decorative. */}
        <StatusGlyph status={status} size="lg" className="mt-0.5" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* No truncate — a wrapping title is what text-balance is for. */}
            <h3 className="text-balance text-[13px] font-semibold text-primary">
              {title}
            </h3>
            <StatusPill status={status} />
          </div>
          {description && (
            <p className="mt-1 text-pretty text-[12px] text-secondary">
              {description}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {onNotify && (
            <button
              type="button"
              onClick={onNotify}
              aria-pressed={notifyEnabled}
              aria-label="Notify when done"
              // Hit areas extend vertically only — the neighbour sits 4px away.
              className={cn(
                "relative grid h-7 w-7 place-items-center rounded-sm outline-none transition-colors before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] focus-visible:ring-2 focus-visible:ring-accent/50",
                notifyEnabled
                  ? "bg-accent-soft text-accent"
                  : "text-icon-muted hover:bg-surface-hover hover:text-icon",
              )}
            >
              <Bell className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          )}
          {onDetach && (
            <button
              type="button"
              onClick={onDetach}
              aria-label="Run in background"
              className="relative grid h-7 w-7 place-items-center rounded-sm text-icon-muted outline-none transition-colors before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Minimize2 className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3">
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
          {indeterminate ? (
            <div className="absolute inset-y-0 w-1/3 animate-[indeterminate_1.4s_ease-in-out_infinite] rounded-full bg-accent" />
          ) : (
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out"
              style={{ width: `${pct}%` }}
            />
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] tabular-nums text-tertiary">
          <span>
            Elapsed <span className="text-secondary">{elapsed}</span>
          </span>
          {!indeterminate && (
            <span className="text-secondary">{Math.round(pct)}%</span>
          )}
          {eta && (
            <span>
              ETA <span className="text-secondary">{eta}</span>
            </span>
          )}
        </div>
      </div>

      {lastUpdate && (
        <div className="mt-3 rounded-md bg-surface-muted/50 px-3 py-2 text-[11px] leading-4 text-secondary">
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            Last update
            {lastUpdateAt && (
              <span className="ml-1 normal-case tracking-normal tabular-nums">
                · {lastUpdateAt}
              </span>
            )}
          </span>
          <p className="mt-0.5 text-pretty text-secondary">{lastUpdate}</p>
        </div>
      )}

      {status === "error" && (onRetry || onDismiss) && (
        <div className="mt-3 flex items-center gap-1.5">
          {/* A failed task now offers its next step in place — re-run or clear —
              rather than a footer that renders nothing. True push-buttons. */}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="press-feedback inline-flex h-7 items-center gap-1 rounded-sm border border-border-soft bg-surface-hover px-2 text-[11px] font-medium text-primary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={2} /> Retry
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="press-feedback inline-flex h-7 items-center gap-1 rounded-sm px-2 text-[11px] font-medium text-secondary outline-none hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <X className="h-3 w-3" strokeWidth={2} /> Dismiss
            </button>
          )}
        </div>
      )}

      {(onPause || onCancel) && status === "running" && (
        <div className="mt-3 flex items-center gap-1.5">
          {/* True push-buttons — §16 press-feedback exception. */}
          {onPause && (
            <button
              type="button"
              onClick={onPause}
              className="press-feedback inline-flex h-7 items-center gap-1 rounded-sm border border-border-soft bg-surface-hover px-2 text-[11px] font-medium text-primary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Pause className="h-3 w-3" strokeWidth={2} /> Pause
            </button>
          )}
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              // Destructive control: danger-soft tint + the sanctioned danger ring (§15).
              className="press-feedback inline-flex h-7 items-center gap-1 rounded-sm px-2 text-[11px] font-medium text-danger-strong outline-none hover:bg-danger-soft focus-visible:ring-2 focus-visible:ring-danger-strong/20"
            >
              <Square className="h-3 w-3" strokeWidth={2} /> Cancel
            </button>
          )}
        </div>
      )}
    </div>
  );
}
