"use client";

import * as React from "react";
import { Boxes, FileBox, ListTodo, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Disclosure,
  DisclosureContent,
  DisclosureTrigger,
} from "@/components/ui/disclosure";

export interface ContextGroupHeaderProps {
  /** Human-readable session / mission title. */
  title: string;
  /** The context identifier this group is keyed on. */
  contextId: string;
  /** Counts for the three things a context groups together. */
  counts?: { tasks?: number; messages?: number; artifacts?: number };
  /** Relative time the context was last touched. */
  updatedAt?: string;
  /** Owning agent / crew label. */
  owner?: string;
  /** When provided, the header becomes a disclosure wrapping the grouped rows. */
  children?: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

function CountChip({
  Icon,
  value,
}: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  value: number;
}) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-tertiary">
      <Icon className="h-3 w-3" strokeWidth={1.8} />
      {value}
    </span>
  );
}

/**
 * Groups related tasks, messages, and artifacts under one session / mission
 * context — the A2A `contextId`. Acts as a quiet section header; when given
 * children it collapses them behind a disclosure.
 */
export function ContextGroupHeader({
  title,
  contextId,
  counts,
  updatedAt,
  owner,
  children,
  defaultOpen = true,
  className,
}: ContextGroupHeaderProps) {
  const headerInner = (
    <>
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-accent-soft text-accent">
        <Boxes className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1 text-left">
        <span className="block truncate text-balance text-[13px] font-semibold text-primary">
          {title}
        </span>
        <span className="block truncate font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {contextId}
          {owner && <span className="ml-1 normal-case tracking-normal">· {owner}</span>}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {counts?.tasks != null && <CountChip Icon={ListTodo} value={counts.tasks} />}
        {counts?.messages != null && (
          <CountChip Icon={MessageSquare} value={counts.messages} />
        )}
        {counts?.artifacts != null && (
          <CountChip Icon={FileBox} value={counts.artifacts} />
        )}
        {updatedAt && (
          <span className="text-[11px] tabular-nums text-tertiary">{updatedAt}</span>
        )}
      </div>
    </>
  );

  if (!children) {
    return (
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-lg border border-border-soft bg-surface px-3 py-2.5",
          className,
        )}
      >
        {headerInner}
      </div>
    );
  }

  return (
    <Disclosure
      defaultOpen={defaultOpen}
      className={cn(
        // overflow-hidden clips the trigger's hover fill to the card radius;
        // the trigger's focus ring goes inset for the same reason.
        "overflow-hidden rounded-lg border border-border-soft bg-surface",
        className,
      )}
    >
      <DisclosureTrigger
        className="flex w-full items-center gap-2.5 px-3 py-2.5 transition-colors duration-150 hover:bg-surface-hover focus-visible:ring-inset"
        chevronClassName="duration-200 ease-in-out-strong"
      >
        {headerInner}
      </DisclosureTrigger>
      {/* Content unmounts on close, so the animation is enter-only. */}
      <DisclosureContent className="animate-enter-up border-t border-border-soft p-3">
        {children}
      </DisclosureContent>
    </Disclosure>
  );
}
