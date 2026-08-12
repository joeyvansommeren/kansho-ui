"use client";

import * as React from "react";
import { ChevronsRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";

export interface CollapsedSideNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
  badge?: string | number;
  active?: boolean;
}

export interface CollapsedSideNavProps {
  workspaceInitials: string;
  items: CollapsedSideNavItem[];
  onExpand?: () => void;
  footer?: React.ReactNode;
  className?: string;
}

export function CollapsedSideNav({
  workspaceInitials,
  items,
  onExpand,
  footer,
  className,
}: CollapsedSideNavProps) {
  return (
    <aside
      aria-label="Primary (collapsed)"
      className={cn(
        "flex h-full w-14 flex-col items-center border-r border-border-soft bg-sidebar py-2",
        className,
      )}
    >
      {/* dark: quiet elevated tile — bg-primary flips to near-white and reads as a bright block on the dark rail */}
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-[11px] font-semibold text-inverse dark:bg-surface-hover dark:text-primary">
        {workspaceInitials}
      </div>
      <button
        type="button"
        onClick={onExpand}
        aria-label="Expand navigation"
        // 28px visual, 40px effective hit area; true push-button.
        className="relative mt-2 inline-grid h-7 w-7 place-items-center rounded-md text-tertiary press-feedback outline-none before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <ChevronsRight className="h-3.5 w-3.5" strokeWidth={1.8} />
      </button>
      <nav className="mt-3 flex flex-1 flex-col gap-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isInteractive = !!item.href || !!item.onClick;
          // Fold the badge into the accessible name — otherwise the fixed
          // aria-label swallows the count entirely.
          const accessibleName =
            item.badge !== undefined
              ? `${item.label} (${item.badge})`
              : item.label;
          const cls = cn(
            "relative inline-grid h-9 w-9 place-items-center rounded-md outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent/50",
            item.active
              ? "bg-surface text-primary"
              : isInteractive
                ? "text-icon-muted hover:bg-surface hover:text-icon"
                : "text-icon-muted cursor-default",
          );
          const inner = (
            <>
              <Icon className="h-4 w-4" strokeWidth={1.8} />
              <span className="sr-only">{item.label}</span>
              {item.badge !== undefined && (
                <span className="absolute -right-0.5 -top-0.5 grid h-3.5 min-w-[14px] place-items-center rounded-full bg-accent-strong px-1 text-[10px] font-semibold tabular-nums text-inverse">
                  {item.badge}
                </span>
              )}
            </>
          );

          if (item.href) {
            return (
              <Tooltip key={item.id} content={item.label} side="right">
                <a
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  aria-label={accessibleName}
                  className={cls}
                >
                  {inner}
                </a>
              </Tooltip>
            );
          }
          if (item.onClick) {
            return (
              <Tooltip key={item.id} content={item.label} side="right">
                <button
                  type="button"
                  onClick={item.onClick}
                  aria-current={item.active ? "page" : undefined}
                  aria-label={accessibleName}
                  className={cls}
                >
                  {inner}
                </button>
              </Tooltip>
            );
          }
          return (
            <div
              key={item.id}
              role="presentation"
              aria-current={item.active ? "page" : undefined}
              data-preview
              className={cls}
            >
              {inner}
            </div>
          );
        })}
      </nav>
      {footer && <div className="mt-auto pt-2">{footer}</div>}
    </aside>
  );
}
