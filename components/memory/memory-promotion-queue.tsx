"use client";

import * as React from "react";
import { ArrowUpToLine, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import { Tag } from "@/components/ui/tag";
import { Checkbox } from "@/components/ui/checkbox";
import {
  MEMORY_SCOPE_META,
  MEMORY_STATE_META,
  confidenceTone,
  formatConfidence,
  type MemoryScope,
} from "./memory-types";

export interface ProposedMemory {
  id: string;
  fact: string;
  /** Proposed layer/scope it would be promoted into. */
  scope: MemoryScope;
  confidence: number;
  /** Why the agent thinks this is worth keeping. */
  reason: string;
  source: string;
}

export interface MemoryPromotionQueueProps {
  proposals: ProposedMemory[];
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  /**
   * Provide either bulk handler to opt into multi-select: a leading checkbox
   * per row, an indeterminate select-all in the header, and an action bar that
   * appears once at least one row is selected. The per-row handlers stay.
   */
  onApproveMany?: (ids: string[]) => void;
  onRejectMany?: (ids: string[]) => void;
  className?: string;
}

export function MemoryPromotionQueue({
  proposals,
  onApprove,
  onReject,
  onApproveMany,
  onRejectMany,
  className,
}: MemoryPromotionQueueProps) {
  const selectable = !!(onApproveMany || onRejectMany);
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set());

  // Derive the live selection from the raw state intersected with the current
  // proposals, so a fact that leaves the queue drops out of the counts and the
  // bulk callbacks without a syncing effect (React's "you might not need an
  // effect"). Any stale ids left in `selected` are simply never rendered.
  const activeSelected = React.useMemo(() => {
    if (!selectable || selected.size === 0) return new Set<string>();
    const present = new Set(proposals.map((p) => p.id));
    const next = new Set<string>();
    for (const id of selected) if (present.has(id)) next.add(id);
    return next;
  }, [selectable, proposals, selected]);

  const selectedCount = activeSelected.size;
  const allSelected = proposals.length > 0 && selectedCount === proposals.length;
  const someSelected = selectedCount > 0 && !allSelected;
  const headerState: boolean | "indeterminate" = allSelected
    ? true
    : someSelected
      ? "indeterminate"
      : false;

  const toggleAll = (checked: boolean | "indeterminate") => {
    setSelected(checked === true ? new Set(proposals.map((p) => p.id)) : new Set());
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Preserve queue order so the ids handed to the bulk callbacks read the same
  // way the list does.
  const selectedIds = () => proposals.filter((p) => activeSelected.has(p.id)).map((p) => p.id);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl bg-surface shadow-card",
        className,
      )}
    >
      <header className="flex items-center gap-2 border-b border-border-soft bg-surface-hover px-3 py-2">
        {selectable && (
          <Checkbox
            checked={headerState}
            onCheckedChange={toggleAll}
            disabled={proposals.length === 0}
            aria-label="Select all proposals"
          />
        )}
        <ArrowUpToLine className="h-3.5 w-3.5 text-tertiary" strokeWidth={1.8} aria-hidden="true" />
        <span className="text-[12px] font-medium text-primary">Promotion queue</span>
        <span className="ml-auto text-[11px] tabular-nums text-tertiary">
          {proposals.length} awaiting review
        </span>
      </header>
      {selectable && selectedCount > 0 && (
        <div className="flex items-center gap-2 border-b border-border-soft bg-accent-soft/40 px-3 py-1.5">
          <span className="text-[11px] font-medium tabular-nums text-primary">
            {selectedCount} selected
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            {onApproveMany && (
              <button
                type="button"
                onClick={() => {
                  onApproveMany(selectedIds());
                  setSelected(new Set());
                }}
                className="press-feedback relative inline-flex items-center gap-1 rounded-md bg-success-soft pl-1.5 pr-2 py-1 text-[11px] font-medium text-success-strong outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-success-soft-hover focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <Check className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                Approve {selectedCount}
              </button>
            )}
            {onRejectMany && (
              <button
                type="button"
                onClick={() => {
                  onRejectMany(selectedIds());
                  setSelected(new Set());
                }}
                className="press-feedback relative inline-flex items-center gap-1 rounded-md pl-1.5 pr-2 py-1 text-[11px] font-medium text-secondary outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-danger-soft hover:text-danger-strong focus-visible:ring-2 focus-visible:ring-danger-strong/20"
              >
                <X className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                Reject {selectedCount}
              </button>
            )}
          </div>
        </div>
      )}
      {proposals.length === 0 ? (
        <p className="px-3 py-6 text-center text-pretty text-[12px] text-tertiary">
          Nothing waiting for promotion.
        </p>
      ) : (
        <ul className="divide-y divide-border-soft">
          {proposals.map((p) => {
            const scope = MEMORY_SCOPE_META[p.scope];
            return (
              <li key={p.id} className="flex gap-2.5 px-3 py-2.5">
                {selectable && (
                  <Checkbox
                    checked={activeSelected.has(p.id)}
                    onCheckedChange={() => toggleOne(p.id)}
                    aria-label={`Select: ${p.fact}`}
                    className="mt-0.5 shrink-0"
                  />
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusPill
                      status={MEMORY_STATE_META.candidate.pill}
                      label={MEMORY_STATE_META.candidate.label}
                    />
                    <Tag tone={scope.tone}>→ {scope.label}</Tag>
                    <Tag tone={confidenceTone(p.confidence)}>
                      {formatConfidence(p.confidence)} conf
                    </Tag>
                  </div>
                  <p className="text-pretty text-[13px] leading-[18px] text-primary">{p.fact}</p>
                  <p className="text-pretty text-[11px] leading-4 text-tertiary">{p.reason}</p>
                  <p className="font-mono text-[10px] text-tertiary">{p.source}</p>
                  {(onApprove || onReject) && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      {onApprove && (
                        <button
                          type="button"
                          onClick={() => onApprove(p.id)}
                          className="press-feedback relative inline-flex items-center gap-1 rounded-md bg-success-soft pl-1.5 pr-2 py-1 text-[11px] font-medium text-success-strong outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-success-soft-hover focus-visible:ring-2 focus-visible:ring-accent/50"
                        >
                          <Check className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                          Approve
                        </button>
                      )}
                      {onReject && (
                        <button
                          type="button"
                          onClick={() => onReject(p.id)}
                          className="press-feedback relative inline-flex items-center gap-1 rounded-md pl-1.5 pr-2 py-1 text-[11px] font-medium text-secondary outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-danger-soft hover:text-danger-strong focus-visible:ring-2 focus-visible:ring-danger-strong/20"
                        >
                          <X className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                          Reject
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
