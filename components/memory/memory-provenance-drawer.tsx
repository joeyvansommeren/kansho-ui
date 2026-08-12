"use client";

import * as React from "react";
import {
  FileText,
  MessageSquare,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Sheet } from "@/components/surfaces/modal";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

export type ProvenanceKind = "message" | "file" | "tool-call" | "approval";

export interface ProvenanceEvent {
  id: string;
  kind: ProvenanceKind;
  /** Title — sender, file path, tool name, or approver. */
  title: string;
  /** The raw excerpt or payload that produced the memory. */
  excerpt: string;
  timestamp: string;
  /** Optional attribution, e.g. "by the operator" or "reasoning-model". */
  actor?: string;
}

export interface MemoryProvenanceDrawerProps {
  open: boolean;
  onClose: () => void;
  /** The fact this provenance chain explains. */
  fact: string;
  events: ProvenanceEvent[];
  className?: string;
}

const KIND_META: Record<
  ProvenanceKind,
  { Icon: LucideIcon; label: string; tone: "accent" | "neutral" | "warning" | "success" }
> = {
  message: { Icon: MessageSquare, label: "Message", tone: "accent" },
  file: { Icon: FileText, label: "File", tone: "neutral" },
  "tool-call": { Icon: Wrench, label: "Tool call", tone: "warning" },
  approval: { Icon: ShieldCheck, label: "Approval", tone: "success" },
};

export function MemoryProvenanceDrawer({
  open,
  onClose,
  fact,
  events,
  className,
}: MemoryProvenanceDrawerProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      side="right"
      width={460}
      title="Where this came from"
      description={fact}
      // Drawer recipe (design.md §16): ease-panel, 250ms in / 180ms out —
      // tw-animate reads --tw-duration/--tw-ease from these utilities.
      className={cn(
        "duration-250 ease-panel data-[state=closed]:duration-180",
        className,
      )}
    >
      <ol className="-m-4 flex flex-col gap-2 p-4">
        {events.map((e, i) => {
          const meta = KIND_META[e.kind];
          const Icon = meta.Icon;
          return (
            <li key={e.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-surface-muted text-icon-muted">
                  <Icon className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                </span>
                {i < events.length - 1 && (
                  <span className="mt-1 w-px flex-1 bg-border-default" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1 pb-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Tag tone={meta.tone}>{meta.label}</Tag>
                  <span className="truncate text-[12px] font-medium text-primary">
                    {e.title}
                  </span>
                  <span className="ml-auto text-[10px] tabular-nums text-tertiary">
                    {e.timestamp}
                  </span>
                </div>
                <blockquote className="mt-1 rounded-md bg-surface-muted/50 px-2.5 py-1.5 text-pretty text-[12px] leading-[17px] text-secondary">
                  {e.excerpt}
                </blockquote>
                {e.actor && (
                  <p className="mt-1 font-mono text-[10px] text-tertiary">{e.actor}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Sheet>
  );
}
