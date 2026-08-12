"use client";

import * as React from "react";
import {
  ChevronRight,
  ChevronsLeft,
  type LucideIcon,
} from "lucide-react";
import { AgentDot } from "@/components/ui/agent-dot";
import { cn } from "@/lib/utils";

export interface SideNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
  badge?: string | number;
  active?: boolean;
  disabled?: boolean;
  status?: "live" | "warning" | "danger";
}

export interface SideNavSection {
  id: string;
  label?: string;
  items: SideNavItem[];
  collapsible?: boolean;
}

export interface SideNavWorkspace {
  name: string;
  initials: string;
  role?: string;
}

export interface SideNavProps {
  workspace: SideNavWorkspace;
  sections: SideNavSection[];
  footer?: React.ReactNode;
  onCollapse?: () => void;
  collapsible?: boolean;
  width?: number;
  className?: string;
}

export function SideNav({
  workspace,
  sections,
  footer,
  onCollapse,
  collapsible = true,
  width = 244,
  className,
}: SideNavProps) {
  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border-soft bg-sidebar text-secondary",
        className,
      )}
      style={{ width }}
      aria-label="Primary"
    >
      <div className="flex h-11 items-center gap-2 px-3">
        <AgentDot tone="blue" size="md" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-medium text-primary">
            {workspace.name}
          </div>
          {workspace.role && (
            <div className="truncate text-[10px] text-tertiary">
              {workspace.role}
            </div>
          )}
        </div>
        {collapsible && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse navigation"
            // 24px visual, 40px effective hit area via the pseudo-element.
            className="relative inline-grid h-6 w-6 place-items-center rounded-md text-tertiary outline-none press-feedback before:absolute before:-inset-2 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <ChevronsLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-1.5">
        {sections.map((section) => (
          <SideNavSectionView key={section.id} section={section} />
        ))}
      </nav>
      {footer && (
        <div className="border-t border-border-soft px-2 py-2">{footer}</div>
      )}
    </aside>
  );
}

function SideNavSectionView({ section }: { section: SideNavSection }) {
  const [open, setOpen] = React.useState(true);
  const sectionContentId = React.useId();
  const toggleable = !!section.collapsible && !!section.label;
  return (
    <div className="mb-2">
      {section.label && (
        <button
          type="button"
          onClick={() => toggleable && setOpen((o) => !o)}
          aria-expanded={toggleable ? open : undefined}
          aria-controls={toggleable ? sectionContentId : undefined}
          className={cn(
            "flex w-full items-center justify-between rounded-sm px-2 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
            toggleable && "hover:text-secondary",
          )}
        >
          <span>{section.label}</span>
          {toggleable && (
            <ChevronRight
              aria-hidden
              // Chevron tracks the same 200ms curve as the section collapse.
              className={cn(
                "h-3 w-3 transition-transform duration-200 ease-in-out-strong motion-reduce:transition-none",
                open && "rotate-90",
              )}
              strokeWidth={1.8}
            />
          )}
        </button>
      )}
      {/* Collapse animates grid-template-rows 1fr↔0fr (disclosure recipe,
          §16). Items stay mounted; `inert` removes the hidden ones from the
          tab order and accessibility tree while closed. */}
      <div
        className={cn(
          "grid",
          toggleable &&
            "transition-[grid-template-rows] duration-200 ease-in-out-strong motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div
          id={sectionContentId}
          inert={toggleable && !open ? true : undefined}
          // -m-0.5/p-0.5 cancel out in layout but push the clip edge 2px
          // outward, so row focus rings are not cut by overflow-hidden.
          className="-m-0.5 min-h-0 overflow-hidden p-0.5"
        >
          {section.items.map((item) => (
            <SideNavRow key={item.id} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SideNavRow({ item }: { item: SideNavItem }) {
  const Icon = item.icon;
  const isInteractive = !item.disabled && (!!item.href || !!item.onClick);
  const rowClass = cn(
    "group flex h-7 items-center gap-2 rounded-md px-2 text-[13px] font-medium transition-colors w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
    item.active
      ? "bg-surface text-primary shadow-[0_1px_0_rgba(0,0,0,0.02)]"
      : isInteractive
        ? "text-secondary hover:bg-surface hover:text-primary"
        : "text-secondary",
    item.disabled && "cursor-not-allowed text-disabled",
    !isInteractive && !item.disabled && "cursor-default",
  );
  const inner = (
    <>
      <Icon
        className={cn(
          "h-3.5 w-3.5 shrink-0",
          item.disabled
            ? "text-icon-muted"
            : item.active
              ? "text-icon"
              : "text-icon-muted group-hover:text-icon",
        )}
        strokeWidth={1.8}
      />
      <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
      {item.status && (
        <>
          <span
            aria-hidden
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              item.status === "live" && "bg-success-strong",
              item.status === "warning" && "bg-warning-fg",
              item.status === "danger" && "bg-danger-strong",
            )}
          />
          {/* Text twin so the colour-coded dot isn't the sole state carrier. */}
          <span className="sr-only">
            {item.status === "live"
              ? "Live"
              : item.status === "warning"
                ? "Warning"
                : "Alert"}
          </span>
        </>
      )}
      {item.badge !== undefined && (
        <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-secondary">
          {item.badge}
        </span>
      )}
    </>
  );

  if (item.href && !item.disabled) {
    return (
      <a
        href={item.href}
        aria-current={item.active ? "page" : undefined}
        className={rowClass}
        // With both href and onClick, a plain left-click runs the handler
        // (client-side navigation) while middle-click, cmd/ctrl-click, and
        // copy-link keep native anchor behaviour.
        onClick={
          item.onClick
            ? (e) => {
                if (
                  e.button !== 0 ||
                  e.metaKey ||
                  e.ctrlKey ||
                  e.shiftKey ||
                  e.altKey
                ) {
                  return;
                }
                e.preventDefault();
                item.onClick?.();
              }
            : undefined
        }
      >
        {inner}
      </a>
    );
  }

  if (item.onClick && !item.disabled) {
    return (
      <button
        type="button"
        onClick={item.onClick}
        aria-current={item.active ? "page" : undefined}
        className={rowClass}
      >
        {inner}
      </button>
    );
  }

  // Static preview: no href, no onClick — renders as inert non-interactive row.
  return (
    <div
      role={item.disabled ? undefined : "presentation"}
      aria-disabled={item.disabled || undefined}
      aria-current={item.active ? "page" : undefined}
      data-preview={!item.disabled || undefined}
      className={rowClass}
    >
      {inner}
    </div>
  );
}
