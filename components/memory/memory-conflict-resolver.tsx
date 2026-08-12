"use client";

import * as React from "react";
import { GitMerge, Layers, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import { Tag } from "@/components/ui/tag";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";
import {
  MEMORY_STATE_META,
  confidenceTone,
  formatConfidence,
} from "./memory-types";

export type ConflictResolution = "keep-both" | "merge" | "delete-old";

export interface ConflictSide {
  fact: string;
  confidence: number;
  source: string;
  timestamp: string;
}

export interface MemoryConflictResolverProps {
  /** The existing fact, currently active. */
  existing: ConflictSide;
  /** The incoming fact that conflicts with it. */
  incoming: ConflictSide;
  onResolve?: (resolution: ConflictResolution) => void;
  className?: string;
}

function Side({
  side,
  state,
  align,
}: {
  side: ConflictSide;
  state: "active" | "candidate";
  align: "old" | "new";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border p-3",
        align === "old"
          ? "border-border-soft bg-surface-muted/40"
          : "border-accent/40 bg-accent-soft",
      )}
    >
      <div className="flex items-center gap-1.5">
        <StatusPill
          status={MEMORY_STATE_META[state].pill}
          label={state === "active" ? "Active (old)" : "Candidate (new)"}
        />
        <Tag tone={confidenceTone(side.confidence)}>
          {formatConfidence(side.confidence)} conf
        </Tag>
      </div>
      <p className="text-pretty text-[13px] leading-[18px] text-primary">{side.fact}</p>
      <div className="flex flex-col gap-0.5 text-[11px] text-tertiary">
        <span className="font-mono">{side.source}</span>
        <span>{side.timestamp}</span>
      </div>
    </div>
  );
}

export function MemoryConflictResolver({
  existing,
  incoming,
  onResolve,
  className,
}: MemoryConflictResolverProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-danger-strong/30 bg-surface p-3.5",
        className,
      )}
    >
      <header className="flex items-center gap-1.5">
        <StatusPill
          status={MEMORY_STATE_META.conflicted.pill}
          label={MEMORY_STATE_META.conflicted.label}
        />
        <span className="text-balance text-[12px] font-medium text-primary">
          Two facts disagree
        </span>
      </header>

      <div className="grid gap-2 sm:grid-cols-2">
        <Side side={existing} state="active" align="old" />
        <Side side={incoming} state="candidate" align="new" />
      </div>

      {onResolve && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border-soft pt-3">
          <button
            type="button"
            onClick={() => onResolve("keep-both")}
            className="press-feedback relative inline-flex items-center gap-1 rounded-md pl-1.5 pr-2 py-1 text-[11px] font-medium text-secondary outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Layers className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
            Keep both
          </button>
          <button
            type="button"
            onClick={() => onResolve("merge")}
            className="press-feedback relative inline-flex items-center gap-1 rounded-md bg-accent-soft pl-1.5 pr-2 py-1 text-[11px] font-medium text-accent-strong outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-accent-soft-hover focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <GitMerge className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
            Merge
          </button>
          <InlineConfirmButton
            onConfirm={() => onResolve("delete-old")}
            className="press-feedback focus-visible:ring-danger-strong/20"
            confirmLabel="Confirm delete?"
            idleLabel={
              <>
                <Trash2 className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                Delete old
              </>
            }
          />
        </div>
      )}
    </section>
  );
}
