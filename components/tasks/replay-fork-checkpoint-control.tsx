import * as React from "react";
import {
  GitBranch,
  GitCompare,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/loaders/spinner";
import { StatusPill } from "@/components/agent/status-pill";
import { CHECKPOINT_META, type CheckpointState } from "./task-types";

export interface ReplayForkCheckpointControlProps {
  /** Checkpoint identifier / label, e.g. "ckpt-7 · after tool call". */
  label: string;
  /** When the checkpoint was captured. */
  capturedAt?: string;
  /** Short summary of the state at this checkpoint. */
  summary?: string;
  state: CheckpointState;
  /** Retry the run from this checkpoint. */
  onReplay?: () => void;
  /** Branch a new run from this checkpoint. */
  onFork?: () => void;
  /** Compare the forked branch outcome against the original. */
  onCompare?: () => void;
  className?: string;
}

/**
 * A LangGraph-style time-travel control for a single checkpoint: retry from
 * here, branch from here, or compare a branch outcome. The action set narrows
 * as the checkpoint moves through its lifecycle (available → replaying / forked
 * → branch accepted / abandoned).
 */
export function ReplayForkCheckpointControl({
  label,
  capturedAt,
  summary,
  state,
  onReplay,
  onFork,
  onCompare,
  className,
}: ReplayForkCheckpointControlProps) {
  const meta = CHECKPOINT_META[state];
  const busy = state === "replaying";
  const terminal = state === "branch-accepted" || state === "branch-abandoned";
  const showCompare =
    onCompare && (state === "forked" || state === "branch-accepted");

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border-soft bg-surface p-3",
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-surface-muted text-tertiary">
          <GitBranch className="h-3.5 w-3.5" strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-mono text-[11px] text-primary">{label}</span>
            <StatusPill status={meta.pill} label={meta.label} />
          </div>
          {capturedAt && (
            <span className="text-[10px] tabular-nums text-tertiary">
              captured {capturedAt}
            </span>
          )}
          {summary && (
            <p className="mt-1 text-pretty text-[12px] leading-snug text-secondary">{summary}</p>
          )}
        </div>
      </div>

      {(!terminal || showCompare) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {!terminal && onReplay && (
            <button
              type="button"
              disabled={busy}
              onClick={onReplay}
              className="relative inline-flex h-7 items-center gap-1 rounded-sm border border-border-soft bg-surface-hover px-2 text-[11px] font-medium text-primary outline-none press-feedback before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50"
            >
              {/* Both glyphs stay mounted; the busy swap cross-fades in place
                  (§16 sanctioned icon state-swap). */}
              <span className="relative grid h-3 w-3 place-items-center">
                <RotateCcw
                  className={cn(
                    "col-start-1 row-start-1 h-3 w-3 icon-swap-state",
                    busy ? "icon-swap-inactive" : "icon-swap-active",
                  )}
                  strokeWidth={2}
                />
                <span
                  aria-hidden
                  className={cn(
                    "col-start-1 row-start-1 grid h-3 w-3 place-items-center icon-swap-state",
                    busy ? "icon-swap-active" : "icon-swap-inactive",
                  )}
                >
                  {/* Kept mounted for the cross-fade; frozen while inactive. */}
                  <Spinner size="sm" paused={!busy} />
                </span>
              </span>
              {busy ? "Replaying" : "Replay"}
            </button>
          )}
          {!terminal && onFork && (
            <button
              type="button"
              disabled={busy}
              onClick={onFork}
              className="relative inline-flex h-7 items-center gap-1 rounded-sm border border-border-soft bg-surface-hover px-2 text-[11px] font-medium text-primary outline-none press-feedback before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50"
            >
              <GitBranch className="h-3 w-3" strokeWidth={2} />
              Branch
            </button>
          )}
          {showCompare && (
            <button
              type="button"
              onClick={onCompare}
              className="relative inline-flex h-7 items-center gap-1 rounded-sm px-2 text-[11px] font-medium text-accent outline-none press-feedback before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <GitCompare className="h-3 w-3" strokeWidth={2} />
              Compare branch
            </button>
          )}
        </div>
      )}
    </div>
  );
}
