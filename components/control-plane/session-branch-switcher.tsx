"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Command as CommandPrimitive } from "cmdk";
import { Check, ChevronDown, GitBranch, GitMerge, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SessionBranchOption {
  id: string;
  /** Short branch label — e.g. "main", "audit/m-2014", "exp/eviction-policy". */
  label: string;
  /** Source the branch forked from. */
  base?: string;
  /** Latest event note — "5 messages ahead · 2 behind". */
  status?: string;
  /** Tone for the meta chip. */
  tone?: "neutral" | "accent" | "warning" | "success";
  /** Number of unresolved decision points on the branch. */
  pending?: number;
  /** Whether the branch is the current operator-visible state. */
  current?: boolean;
}

export interface SessionBranchSwitcherProps {
  branches: SessionBranchOption[];
  value: string;
  onChange: (id: string) => void;
  onFork?: () => void;
  onMerge?: (id: string) => void;
  className?: string;
}

const TONE_BG = {
  neutral: "bg-surface-muted text-secondary",
  accent: "bg-accent-soft text-accent-strong",
  warning: "bg-warning-bg text-warning-fg",
  success: "bg-success-soft text-success-strong",
} as const;

export function SessionBranchSwitcher({
  branches,
  value,
  onChange,
  onFork,
  onMerge,
  className,
}: SessionBranchSwitcherProps) {
  const [open, setOpen] = React.useState(false);
  // cmdk uses lower-cased option values as the highlight key.
  const [highlightId, setHighlightId] = React.useState<string>(value);
  const current = branches.find((branch) => branch.id === value) ?? branches[0];
  const highlighted = branches.find((branch) => branch.id === highlightId);
  const canMerge = onMerge && highlighted && highlighted.id !== value;

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setHighlightId(value);
        setOpen(next);
      }}
    >
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border border-border-soft bg-surface px-2 py-1 text-[12px] text-primary transition-colors hover:bg-surface-hover outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            className,
          )}
        >
          <GitBranch className="h-3.5 w-3.5 text-icon-muted" strokeWidth={1.8} />
          <span className="font-mono text-[11px] text-primary">{current?.label}</span>
          {current?.pending && current.pending > 0 && (
            <span className="rounded-full bg-warning-bg px-1 text-[10px] font-medium tabular-nums text-warning-fg">
              {current.pending}
            </span>
          )}
          <ChevronDown className="h-3 w-3 text-icon-muted" strokeWidth={2} />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          className={cn(
            "z-50 w-[320px] overflow-hidden rounded-lg bg-surface shadow-elevated outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            // Origin-aware enter: grows from the trigger, exit ~65% of the enter.
            "origin-(--radix-popover-content-transform-origin) duration-200 ease-out-quint",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0",
            "data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-[130ms] motion-reduce:animate-none!",
          )}
        >
          <header className="flex items-center justify-between border-b border-border-soft bg-surface-hover px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
            <span>Session branches</span>
            <span className="tabular-nums">{branches.length}</span>
          </header>
          <CommandPrimitive value={highlightId} onValueChange={setHighlightId}>
            <CommandPrimitive.List className="max-h-[280px] overflow-y-auto">
              <CommandPrimitive.Empty className="flex flex-col gap-0.5 px-3 py-3">
                <span className="text-[12px] font-medium text-secondary">No branches match.</span>
                <span className="text-pretty text-[11px] text-tertiary">
                  Try the branch name, or fork from current.
                </span>
              </CommandPrimitive.Empty>
              {branches.map((branch) => {
                const selected = branch.id === value;
                return (
                  <CommandPrimitive.Item
                    key={branch.id}
                    value={branch.id}
                    keywords={[branch.label, branch.base, branch.status].filter(Boolean) as string[]}
                    onSelect={() => {
                      onChange(branch.id);
                      setOpen(false);
                    }}
                    className={cn(
                      // No transition: the keyboard-driven highlight must move instantly.
                      "flex w-full cursor-default items-start gap-2 px-3 py-2 text-left outline-none",
                      "data-[selected=true]:bg-surface-hover",
                      selected && "bg-accent-soft data-[selected=true]:bg-accent-soft",
                    )}
                  >
                    <span className="mt-0.5 inline-grid h-4 w-4 place-items-center text-tertiary">
                      {selected ? (
                        <Check className="h-3 w-3 text-accent" strokeWidth={2.2} />
                      ) : (
                        <GitBranch className="h-3 w-3" strokeWidth={1.8} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[12px] text-primary">{branch.label}</span>
                        {branch.current && (
                          <span className="rounded-full bg-success-soft px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.06em] text-success-strong">
                            current
                          </span>
                        )}
                        {branch.pending && branch.pending > 0 && (
                          <span className="rounded-full bg-warning-bg px-1 text-[10px] font-medium tabular-nums text-warning-fg">
                            {branch.pending} pending
                          </span>
                        )}
                      </span>
                      {branch.base && (
                        <span className="mt-0.5 block font-mono text-[10px] text-tertiary">
                          from {branch.base}
                        </span>
                      )}
                      {branch.status && (
                        <span
                          className={cn(
                            "mt-1 inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                            TONE_BG[branch.tone ?? "neutral"],
                          )}
                        >
                          {branch.status}
                        </span>
                      )}
                    </span>
                  </CommandPrimitive.Item>
                );
              })}
            </CommandPrimitive.List>
          </CommandPrimitive>
          {(onFork || onMerge) && (
            <footer className="flex items-center gap-1 border-t border-border-soft p-1">
              {onMerge && (
                <button
                  type="button"
                  disabled={!canMerge}
                  onClick={() => {
                    if (highlighted) {
                      onMerge(highlighted.id);
                      setOpen(false);
                    }
                  }}
                  className={cn(
                    "inline-flex flex-1 items-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
                    canMerge
                      ? "text-secondary hover:bg-surface-hover hover:text-primary"
                      : "cursor-not-allowed text-disabled",
                  )}
                >
                  <GitMerge className="h-3 w-3" strokeWidth={1.8} />
                  {canMerge ? (
                    <span className="truncate">
                      Merge <span className="font-mono">{highlighted?.label}</span> into current
                    </span>
                  ) : (
                    <span className="truncate">Select another branch to merge</span>
                  )}
                </button>
              )}
              {onFork && (
                <button
                  type="button"
                  onClick={() => {
                    onFork();
                    setOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] font-medium text-secondary outline-none transition-colors hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  <Plus className="h-3 w-3" strokeWidth={2} />
                  Fork
                </button>
              )}
            </footer>
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
