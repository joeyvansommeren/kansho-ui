import * as React from "react";
import { Clock, DollarSign, FileText, Hash, Link, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";

export type RunOutcome = "passed" | "failed" | "warning" | "running";

export interface RunSummaryCardProps {
  /** Short run identifier, e.g. "run_01hwf...". */
  runId: string;
  outcome: RunOutcome;
  /** Total wall-clock time, e.g. "1m 42s". */
  duration: string;
  /** Formatted spend, e.g. "$0.28". */
  spend?: string;
  /** Total tests. */
  totalTests?: number;
  /** Passed tests. */
  passedTests?: number;
  /** Failed tests. */
  failedTests?: number;
  /** Receipt / verification ID — links to the verification receipt. */
  receiptId?: string;
  onViewReceipt?: (receiptId: string) => void;
  /** When set and the run failed, a "Re-run" action renders in the footer. */
  onRerun?: () => void;
  /** When set and the run failed, a "View logs" action renders in the footer. */
  onViewLogs?: () => void;
  /** Optional timestamp. */
  completedAt?: string;
  className?: string;
}

// Outcome washes bind alpha-encoded tokens (success-soft / danger-bg /
// warning-bg) — never opaque-token + opacity utility (design.md 2026-06-02).
const OUTCOME_TONE: Record<RunOutcome, string> = {
  passed: "bg-success-soft",
  failed: "bg-danger-bg",
  warning: "bg-warning-bg",
  running: "bg-surface",
};

const OUTCOME_PILL_MAP: Record<RunOutcome, { status: "success" | "error" | "paused" | "running"; label: string }> = {
  passed: { status: "success", label: "All passed" },
  failed: { status: "error", label: "Failed" },
  warning: { status: "paused", label: "Warning" },
  running: { status: "running", label: "Running" },
};

function MetaItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.06em] text-tertiary">
        <Icon className="h-2.5 w-2.5" strokeWidth={2} />
        {label}
      </span>
      <span className="font-mono text-[13px] font-medium tabular-nums text-primary">{value}</span>
    </div>
  );
}

export function RunSummaryCard({
  runId,
  outcome,
  duration,
  spend,
  totalTests,
  passedTests,
  failedTests,
  receiptId,
  onViewReceipt,
  onRerun,
  onViewLogs,
  completedAt,
  className,
}: RunSummaryCardProps) {
  const pill = OUTCOME_PILL_MAP[outcome];
  // Recovery is offered only when the run actually failed — a passing run needs
  // no re-run, and the metrics footer stays quiet.
  const showRecovery = outcome === "failed" && (onRerun || onViewLogs);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border-soft bg-surface",
        OUTCOME_TONE[outcome],
        className,
      )}
    >
      {/* header row */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex flex-1 flex-col gap-0.5">
          <p className="font-mono text-[11px] tabular-nums text-tertiary">{runId}</p>
          {completedAt && (
            <p className="text-[11px] tabular-nums text-tertiary">{completedAt}</p>
          )}
        </div>
        <StatusPill status={pill.status} label={pill.label} />
      </div>

      {/* metrics row */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border-soft px-4 py-3 sm:grid-cols-4">
        <MetaItem icon={Clock} label="Duration" value={duration} />
        {spend && <MetaItem icon={DollarSign} label="Spend" value={spend} />}
        {totalTests !== undefined && (
          <MetaItem
            icon={Hash}
            label="Tests"
            value={
              <span>
                {passedTests ?? totalTests}
                <span className="text-tertiary">/{totalTests}</span>
                {failedTests !== undefined && failedTests > 0 && (
                  <span className="ml-1 text-danger-strong">({failedTests} failed)</span>
                )}
              </span>
            }
          />
        )}
        {receiptId && (
          <div className="flex flex-col gap-0.5">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.06em] text-tertiary">
              <Link className="h-2.5 w-2.5" strokeWidth={2} />
              Receipt
            </span>
            {onViewReceipt ? (
              <button
                type="button"
                onClick={() => onViewReceipt(receiptId)}
                className="truncate rounded-sm text-left font-mono text-[12px] tabular-nums text-accent outline-none hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                {receiptId}
              </button>
            ) : (
              <span className="truncate font-mono text-[12px] tabular-nums text-secondary">{receiptId}</span>
            )}
          </div>
        )}
      </div>

      {showRecovery && (
        // Next step in place: re-run the failed run, or open its logs to see why.
        <div className="flex items-center gap-4 border-t border-border-soft px-4 py-2.5">
          {onRerun && (
            <button
              type="button"
              onClick={onRerun}
              className="inline-flex items-center gap-1 rounded-sm text-[12px] font-medium text-accent-strong outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
              Re-run
            </button>
          )}
          {onViewLogs && (
            <button
              type="button"
              onClick={onViewLogs}
              className="inline-flex items-center gap-1 rounded-sm text-[12px] font-medium text-secondary outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <FileText className="h-3.5 w-3.5" strokeWidth={1.8} />
              View logs
            </button>
          )}
        </div>
      )}
    </div>
  );
}
