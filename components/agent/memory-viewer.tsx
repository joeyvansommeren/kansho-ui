"use client";

import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/tag";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";

export type MemoryKind = "working" | "persistent";

export interface MemoryItem {
  id: string;
  fact: string;
  kind: MemoryKind;
  source?: string;
  confidence?: number; // 0–1
  updatedAt?: string;
}

export interface MemoryViewerProps {
  items: MemoryItem[];
  title?: string;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  className?: string;
}

function confidenceTone(c?: number) {
  if (c === undefined) return "neutral" as const;
  if (c >= 0.8) return "success" as const;
  if (c >= 0.5) return "neutral" as const;
  return "warning" as const;
}

export function MemoryViewer({
  items,
  title = "Memory",
  onEdit,
  onDelete,
  className,
}: MemoryViewerProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border-soft bg-surface",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border-soft px-3 py-2">
        <span className="text-[12px] font-medium text-primary">{title}</span>
        <span className="text-[11px] text-tertiary tabular-nums">
          {items.length} {items.length === 1 ? "fact" : "facts"}
        </span>
      </div>
      <ul className="divide-y divide-border-soft">
        {items.map((item) => (
          <li
            key={item.id}
            className="group flex items-start gap-3 px-3 py-2.5 text-[12px] leading-[18px]"
          >
            <Tag tone={item.kind === "persistent" ? "accent" : "neutral"}>
              {item.kind}
            </Tag>
            <div className="min-w-0 flex-1">
              <div className="text-pretty text-[13px] text-primary">{item.fact}</div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-tertiary">
                {item.source && <span>from {item.source}</span>}
                {typeof item.confidence === "number" && (
                  <Tag tone={confidenceTone(item.confidence)} className="tabular-nums">
                    {(item.confidence * 100).toFixed(0)}% conf
                  </Tag>
                )}
                {item.updatedAt && <span>· {item.updatedAt}</span>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              {/* press-feedback: true icon push-buttons (§16 exception).
                  Hit areas grow tall (40px) but only 2px sideways — half the
                  4px gap — so the two targets touch without overlapping. */}
              {onEdit && (
                <button
                  type="button"
                  aria-label="Edit fact"
                  onClick={() => onEdit(item.id)}
                  className="relative grid h-6 w-6 place-items-center rounded-sm text-icon-muted outline-none press-feedback before:absolute before:-inset-x-0.5 before:-inset-y-2 before:content-[''] hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  <Pencil className="h-3 w-3" strokeWidth={2} />
                </button>
              )}
              {onDelete && (
                // Deleting a fact is irreversible → two-click confirm (arm,
                // auto-revert, Escape) rather than a one-click icon button.
                <InlineConfirmButton
                  aria-label="Delete fact"
                  onConfirm={() => onDelete(item.id)}
                  confirmLabel="Delete?"
                  idleLabel={<Trash2 className="h-3 w-3" strokeWidth={2} />}
                  className="press-feedback"
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
