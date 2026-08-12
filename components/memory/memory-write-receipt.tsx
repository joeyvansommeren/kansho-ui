"use client";

import * as React from "react";
import { RotateCcw, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import { Tag } from "@/components/ui/tag";
import {
  MEMORY_LAYER_META,
  MEMORY_STATE_META,
  type MemoryLayer,
} from "./memory-types";

export interface MemoryWriteReceiptProps {
  /** What was stored. */
  fact: string;
  /** Why the agent stored it. */
  reason: string;
  /** Which layer it landed in. */
  layer: MemoryLayer;
  timestamp: string;
  /** Whether the user can undo this write. */
  reversible: boolean;
  onUndo?: () => void;
  className?: string;
}

export function MemoryWriteReceipt({
  fact,
  reason,
  layer,
  timestamp,
  reversible,
  onUndo,
  className,
}: MemoryWriteReceiptProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-2 rounded-xl bg-surface p-3.5 shadow-card",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-1.5">
        <span className="inline-grid h-6 w-6 place-items-center rounded-md bg-success-soft text-success-strong">
          <Save className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="text-[12px] font-medium text-primary">Memory stored</span>
        <StatusPill
          status={MEMORY_STATE_META.active.pill}
          label={MEMORY_STATE_META.active.label}
        />
        <span className="ml-auto text-[10px] tabular-nums text-tertiary">{timestamp}</span>
      </header>

      <p className="text-pretty text-[13px] leading-[18px] text-primary">{fact}</p>

      <dl className="flex flex-col gap-1 text-[11px]">
        <div className="flex gap-2">
          <dt className="w-12 shrink-0 text-tertiary">Why</dt>
          <dd className="text-pretty text-secondary">{reason}</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="w-12 shrink-0 text-tertiary">Where</dt>
          <dd>
            <Tag tone="neutral">{MEMORY_LAYER_META[layer].label} layer</Tag>
          </dd>
        </div>
      </dl>

      <footer className="flex items-center gap-2 border-t border-border-soft pt-2">
        <span
          className={cn(
            "text-[10px] font-medium uppercase tracking-[0.06em]",
            reversible ? "text-secondary" : "text-tertiary",
          )}
        >
          {reversible ? "Reversible" : "Irreversible"}
        </span>
        {reversible && onUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="press-feedback relative ml-auto inline-flex items-center gap-1 rounded-md pl-1 pr-1.5 py-1 text-[11px] font-medium text-secondary outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
            Undo
          </button>
        )}
      </footer>
    </section>
  );
}
