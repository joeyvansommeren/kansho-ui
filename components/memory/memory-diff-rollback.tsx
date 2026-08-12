"use client";

import * as React from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import { MEMORY_STATE_META } from "./memory-types";

export interface MemoryDiffRollbackProps {
  /** Previous value of the memory. */
  before: string;
  /** Current value after the update. */
  after: string;
  /** What changed it, e.g. "corrected by the operator" or "reinforced from R-1041". */
  changedBy: string;
  timestamp: string;
  /** Whether the previous value can be restored. */
  restorable?: boolean;
  onRestore?: () => void;
  className?: string;
}

export function MemoryDiffRollback({
  before,
  after,
  changedBy,
  timestamp,
  restorable = true,
  onRestore,
  className,
}: MemoryDiffRollbackProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-2.5 rounded-xl bg-surface p-3.5 shadow-card",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-1.5">
        <StatusPill
          status={MEMORY_STATE_META.active.pill}
          label="Updated"
        />
        <span className="text-[12px] text-secondary">{changedBy}</span>
        <span className="ml-auto text-[10px] tabular-nums text-tertiary">{timestamp}</span>
      </header>

      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
        <div className="rounded-lg border border-danger-strong/25 bg-danger-bg px-2.5 py-2">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
            Before
          </div>
          <p className="text-pretty text-[12px] leading-[17px] text-secondary line-through decoration-danger-strong/40">
            {before}
          </p>
        </div>
        <ArrowRight
          className="mx-auto hidden h-4 w-4 text-tertiary sm:block"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <div className="rounded-lg border border-success-strong/25 bg-success-soft px-2.5 py-2">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
            After
          </div>
          <p className="text-pretty text-[12px] leading-[17px] text-primary">{after}</p>
        </div>
      </div>

      {restorable && onRestore && (
        <footer className="flex items-center border-t border-border-soft pt-2">
          <button
            type="button"
            onClick={onRestore}
            className="press-feedback relative ml-auto inline-flex items-center gap-1 rounded-md pl-1 pr-1.5 py-1 text-[11px] font-medium text-secondary outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
            Restore previous value
          </button>
        </footer>
      )}
    </section>
  );
}
