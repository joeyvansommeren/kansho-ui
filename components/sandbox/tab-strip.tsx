"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";

export interface SandboxTab {
  id: string;
  label: string;
  /** Optional path shown as a tooltip. */
  path?: string;
  /** Show a dirty dot when the tab has unsaved edits. */
  dirty?: boolean;
  /** Optional badge — agent-edited, generated, etc. */
  badge?: { label: string; tone?: "neutral" | "accent" | "warning" | "danger" | "success" };
}

export interface TabStripProps {
  tabs: SandboxTab[];
  active: string;
  onSelect: (id: string) => void;
  onClose?: (id: string) => void;
  onNew?: () => void;
  className?: string;
}

// Badge tints bind alpha-encoded tokens (accent-soft / danger-soft /
// success-soft) — never opaque-token + opacity utility (design.md §12).
const BADGE_TONE = {
  neutral: "bg-surface-muted text-secondary",
  accent: "bg-accent-soft text-accent",
  warning: "bg-warning-bg text-warning-fg",
  danger: "bg-danger-soft text-danger-strong",
  success: "bg-success-soft text-success-strong",
} as const;

export function TabStrip({
  tabs,
  active,
  onSelect,
  onClose,
  onNew,
  className,
}: TabStripProps) {
  // Roving tabindex: arrow keys re-select, so DOM focus has to move to the
  // newly-selected tab or focus is left stranded on the previous one.
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  function moveFocus(currentId: string, direction: "next" | "prev" | "first" | "last") {
    const currentIndex = tabs.findIndex((tab) => tab.id === currentId);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex;
    if (direction === "next") nextIndex = (currentIndex + 1) % tabs.length;
    if (direction === "prev") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (direction === "first") nextIndex = 0;
    if (direction === "last") nextIndex = tabs.length - 1;
    const nextId = tabs[nextIndex].id;
    onSelect(nextId);
    tabRefs.current[nextId]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Open files"
      className={cn(
        "flex items-stretch gap-px overflow-x-auto border-b border-border-soft bg-sidebar",
        className,
      )}
    >
      {tabs.map((t) => {
        const isActive = t.id === active;
        return (
          <div
            key={t.id}
            className={cn(
              "group flex shrink-0 items-center gap-1.5 border-r border-border-soft px-2.5 text-[12px] transition-colors",
              isActive
                ? "bg-surface text-primary"
                : "text-secondary hover:bg-surface-hover hover:text-primary",
            )}
          >
            <Tooltip content={t.path ?? t.label} side="bottom">
              {/* Panel-id contract: the consumer renders the active tab's
                  content with role="tabpanel", id={`${tab.id}-panel`}, and
                  aria-labelledby={`${tab.id}-tab`} (CodeEditorPane does this). */}
              <button
                type="button"
                id={`${t.id}-tab`}
                aria-controls={`${t.id}-panel`}
                ref={(node) => {
                  tabRefs.current[t.id] = node;
                }}
                onClick={() => onSelect(t.id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    moveFocus(t.id, "next");
                    return;
                  }
                  if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    moveFocus(t.id, "prev");
                    return;
                  }
                  if (event.key === "Home") {
                    event.preventDefault();
                    moveFocus(t.id, "first");
                    return;
                  }
                  if (event.key === "End") {
                    event.preventDefault();
                    moveFocus(t.id, "last");
                  }
                }}
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                className="flex items-center gap-1.5 rounded-sm py-1.5 font-mono text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
              {t.dirty && (
                <span aria-label="Unsaved" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              )}
              <span className="truncate">{t.label}</span>
              {t.badge && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.08em]",
                    BADGE_TONE[t.badge.tone ?? "neutral"],
                  )}
                >
                  {t.badge.label}
                </span>
              )}
              </button>
            </Tooltip>
            {onClose && (
              <button
                type="button"
                onClick={() => onClose(t.id)}
                aria-label={`Close ${t.label}`}
                // before:-inset-1 lifts the 16px visual to a 24px effective
                // hit area without overlapping the tab label (6px gap away).
                className={cn(
                  "press-feedback relative inline-grid h-4 w-4 place-items-center rounded-sm text-tertiary opacity-[0.55] outline-none before:absolute before:-inset-1 hover:bg-surface-muted hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50 group-hover:opacity-100 group-focus-within:opacity-100",
                  isActive && "opacity-[0.8]",
                )}
              >
                <X className="h-2.5 w-2.5" strokeWidth={2.4} />
              </button>
            )}
          </div>
        );
      })}
      {onNew && (
        <button
          type="button"
          onClick={onNew}
          aria-label="New tab"
          className="press-feedback inline-grid h-7 w-7 shrink-0 place-items-center rounded-sm text-tertiary outline-none hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
