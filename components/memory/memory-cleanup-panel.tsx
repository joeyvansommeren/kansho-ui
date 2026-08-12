"use client";

import * as React from "react";
import { Copy, Eraser, MoonStar, TimerOff, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";
import { MEMORY_STATE_META } from "./memory-types";

export type CleanupReason = "dormant" | "low-confidence" | "expired" | "duplicate";

export interface CleanupCandidate {
  id: string;
  fact: string;
  reason: CleanupReason;
  /** Short detail, e.g. "unused 41d", "32% conf", "expired 3d ago". */
  detail: string;
}

export interface MemoryCleanupPanelProps {
  candidates: CleanupCandidate[];
  onPurge?: (id: string) => void;
  onPurgeAll?: () => void;
  className?: string;
}

const REASON_META: Record<
  CleanupReason,
  {
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    label: string;
    state: keyof typeof MEMORY_STATE_META;
  }
> = {
  dormant: { Icon: MoonStar, label: "Dormant", state: "stale" },
  "low-confidence": { Icon: TrendingDown, label: "Low confidence", state: "stale" },
  expired: { Icon: TimerOff, label: "Expired", state: "expired" },
  duplicate: { Icon: Copy, label: "Duplicate", state: "historical" },
};

export function MemoryCleanupPanel({
  candidates,
  onPurge,
  onPurgeAll,
  className,
}: MemoryCleanupPanelProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl bg-surface shadow-card",
        className,
      )}
    >
      <header className="flex items-center gap-2 border-b border-border-soft bg-surface-hover px-3 py-2">
        <Eraser className="h-3.5 w-3.5 text-tertiary" strokeWidth={1.8} aria-hidden="true" />
        <span className="text-[12px] font-medium text-primary">Cleanup</span>
        <span className="ml-auto text-[11px] tabular-nums text-tertiary">
          {candidates.length} flagged
        </span>
        {onPurgeAll && candidates.length > 0 && (
          <InlineConfirmButton
            onConfirm={onPurgeAll}
            idleLabel="Purge all"
            confirmLabel="Confirm purge all?"
            size="xs"
            className="press-feedback text-secondary hover:bg-danger-soft hover:text-danger-strong focus-visible:ring-danger-strong/20"
          />
        )}
      </header>
      {candidates.length === 0 ? (
        <p className="px-3 py-6 text-center text-pretty text-[12px] text-tertiary">
          Memory is tidy — nothing flagged.
        </p>
      ) : (
        <ul className="divide-y divide-border-soft">
          {candidates.map((c) => {
            const meta = REASON_META[c.reason];
            const Icon = meta.Icon;
            return (
              <li key={c.id} className="flex items-start gap-3 px-3 py-2.5">
                <span className="mt-0.5 inline-grid h-6 w-6 shrink-0 place-items-center rounded-md bg-surface-muted text-icon-muted">
                  <Icon className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusPill
                      status={MEMORY_STATE_META[meta.state].pill}
                      label={meta.label}
                    />
                    <span className="text-[10px] tabular-nums text-tertiary">{c.detail}</span>
                  </div>
                  <p className="mt-1 text-pretty text-[12px] leading-[17px] text-secondary">{c.fact}</p>
                </div>
                {onPurge && (
                  <InlineConfirmButton
                    onConfirm={() => onPurge(c.id)}
                    idleLabel="Purge"
                    confirmLabel="Confirm?"
                    size="xs"
                    className="press-feedback shrink-0 text-secondary hover:bg-danger-soft hover:text-danger-strong focus-visible:ring-danger-strong/20"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
