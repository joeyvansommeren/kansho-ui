import * as React from "react";
import {
  CheckCircle2,
  FilePlus2,
  FilePen,
  FileMinus2,
  Inbox,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import { EmptyState } from "@/components/shell/empty-state";
import { RuntimeSection } from "./runtime-section";

export type FileChangeKind = "added" | "modified" | "removed";

export interface RuntimeFileChange {
  path: string;
  kind: FileChangeKind;
  /** Line delta summary, e.g. "+48 −2". */
  delta?: string;
}

export interface RuntimeProcess {
  id: string;
  label: string;
  status: ToolStatus;
  /** Elapsed / duration label, e.g. "1.8s". */
  meta?: string;
}

export interface RuntimeReviewState {
  label: string;
  status: ToolStatus;
  hint?: string;
}

export interface RuntimeProcessListProps {
  /** Files touched in the most recent turn. */
  lastTurnChanges?: RuntimeFileChange[];
  /** Currently running processes. */
  activeProcesses?: RuntimeProcess[];
  /** Finished tool runs. */
  completedRuns?: RuntimeProcess[];
  /** Review / approval state for the turn. */
  review?: RuntimeReviewState;
  className?: string;
}

const CHANGE_ICON: Record<FileChangeKind, LucideIcon> = {
  added: FilePlus2,
  modified: FilePen,
  removed: FileMinus2,
};

const CHANGE_TONE: Record<FileChangeKind, string> = {
  added: "text-success-strong",
  modified: "text-accent",
  removed: "text-danger-strong",
};

function ProcessRow({ process }: { process: RuntimeProcess }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-border-soft bg-surface px-2.5 py-1.5">
      {process.status === "running" ? (
        <BrailleLoader className="text-[12px] text-accent" aria-label="Running" />
      ) : (
        <StatusPill status={process.status} />
      )}
      <span className="min-w-0 flex-1 truncate text-[12px] text-secondary">
        {process.label}
      </span>
      {process.meta && (
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-tertiary">
          {process.meta}
        </span>
      )}
    </div>
  );
}

/**
 * `Processes` tab content: last-turn file changes, active processes, completed
 * tool runs, and the review state for the turn.
 */
export function RuntimeProcessList({
  lastTurnChanges,
  activeProcesses,
  completedRuns,
  review,
  className,
}: RuntimeProcessListProps) {
  const isEmpty =
    !lastTurnChanges?.length &&
    !activeProcesses?.length &&
    !completedRuns?.length &&
    !review;

  if (isEmpty) {
    return (
      <EmptyState
        icon={Inbox}
        title="No changes yet"
        description="Runtime activity will appear here as the agent works."
        density="panel"
        className="h-full justify-center"
      />
    );
  }

  return (
    <div className={cn("divide-y divide-border-soft", className)}>
      {lastTurnChanges && lastTurnChanges.length > 0 && (
        <RuntimeSection title="Last turn changes" count={lastTurnChanges.length}>
          {lastTurnChanges.map((change) => {
            const Icon = CHANGE_ICON[change.kind];
            return (
              <div
                key={change.path}
                className="flex items-center gap-2 rounded-md px-1 py-1 text-[12px]"
              >
                <Icon
                  className={cn("h-3.5 w-3.5 shrink-0", CHANGE_TONE[change.kind])}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-secondary">
                  <span className="sr-only">{change.kind}: </span>
                  {change.path}
                </span>
                {change.delta && (
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-tertiary">
                    {change.delta}
                  </span>
                )}
              </div>
            );
          })}
        </RuntimeSection>
      )}

      {activeProcesses && activeProcesses.length > 0 && (
        <RuntimeSection title="Active processes" count={activeProcesses.length}>
          {activeProcesses.map((process) => (
            <ProcessRow key={process.id} process={process} />
          ))}
        </RuntimeSection>
      )}

      {completedRuns && completedRuns.length > 0 && (
        <RuntimeSection title="Completed tool runs" count={completedRuns.length}>
          {completedRuns.map((process) => (
            <ProcessRow key={process.id} process={process} />
          ))}
        </RuntimeSection>
      )}

      {review && (
        <RuntimeSection title="Review">
          <div className="flex items-start gap-2 rounded-md border border-border-soft bg-surface px-2.5 py-2">
            {review.status === "success" ? (
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-strong"
                strokeWidth={1.8}
              />
            ) : (
              <StatusPill status={review.status} />
            )}
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-primary">
                {review.label}
              </div>
              {review.hint && (
                <div className="mt-0.5 text-[11px] text-tertiary">{review.hint}</div>
              )}
            </div>
          </div>
        </RuntimeSection>
      )}
    </div>
  );
}
