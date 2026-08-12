"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Sheet } from "@/components/surfaces/modal";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";

export interface WorkflowConfigPanelProps {
  open: boolean;
  onClose: () => void;
  nodeTitle: string;
  nodeType?: string;
  status?: ToolStatus;
  description?: string;
  tabs?: string[];
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
  className?: string;
}

export function WorkflowConfigPanel({
  open,
  onClose,
  nodeTitle,
  nodeType,
  status,
  description,
  tabs,
  activeTab,
  onTabChange,
  children,
  footer,
  width = 420,
  className,
}: WorkflowConfigPanelProps) {
  const baseId = React.useId();
  const panelId = `${baseId}-panel`;
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = tabs ? Math.max(0, tabs.indexOf(activeTab ?? tabs[0])) : 0;

  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (!tabs) return;
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    onTabChange?.(tabs[next]);
    tabRefs.current[next]?.focus();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      side="right"
      width={width}
      title={nodeTitle}
      description={description}
      footer={footer}
      className={cn("p-0", className)}
    >
      <div className="flex items-center gap-2 -mt-2 mb-3">
        {nodeType && (
          <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-accent-strong">
            {nodeType}
          </span>
        )}
        {status && <StatusPill status={status} />}
      </div>

      {tabs && tabs.length > 0 && (
        <div
          role="tablist"
          aria-label="Sections"
          className="-mx-4 mb-4 flex gap-4 border-b border-border-soft px-4"
        >
          {tabs.map((tab, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${i}`}
                aria-selected={isActive}
                aria-controls={panelId}
                tabIndex={isActive ? 0 : -1}
                disabled={!onTabChange}
                onClick={() => onTabChange?.(tab)}
                onKeyDown={onTabChange ? (e) => onTabKeyDown(e, i) : undefined}
                className={cn(
                  "-mb-px border-b-2 px-0.5 py-2 text-[12px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-default",
                  isActive
                    ? // §19: the active-tab indicator is the 2px accent underline.
                      "border-accent text-primary"
                    : "border-transparent text-tertiary hover:text-secondary",
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>
      )}

      <div
        className="flex flex-col gap-4"
        {...(tabs && tabs.length > 0
          ? {
              role: "tabpanel",
              id: panelId,
              "aria-labelledby": `${baseId}-tab-${activeIndex}`,
              tabIndex: 0,
            }
          : {})}
      >
        {children}
      </div>
    </Sheet>
  );
}

export function ConfigGroup({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <header>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-tertiary">
          {title}
        </h3>
        {description && (
          <p className="mt-0.5 text-pretty text-[11px] leading-4 text-tertiary">
            {description}
          </p>
        )}
      </header>
      <div className="flex flex-col gap-3 rounded-lg border border-border-soft bg-surface p-3">
        {children}
      </div>
    </section>
  );
}
