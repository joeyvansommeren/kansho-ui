"use client";

import * as React from "react";
import {
  Bell,
  Search,
  type LucideIcon,
} from "lucide-react";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Tag } from "@/components/ui/tag";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

export interface TopNavCrumb {
  label: string;
  href?: string;
  meta?: string;
}

export interface TopNavAction {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  badge?: number;
}

export interface TopNavProps {
  crumbs?: TopNavCrumb[];
  actions?: TopNavAction[];
  showSearch?: boolean;
  onSearchClick?: () => void;
  showNotifications?: boolean;
  onNotificationsClick?: () => void;
  notificationsCount?: number;
  user?: { name: string; initials: string; status?: "online" | "away" | "busy" };
  /** Ring color around the user-status dot when TopNav sits on non-canvas surfaces. */
  statusRingColor?: string;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function TopNav({
  crumbs = [],
  actions = [],
  showSearch = true,
  onSearchClick,
  showNotifications = true,
  onNotificationsClick,
  notificationsCount,
  user,
  statusRingColor,
  rightSlot,
  className,
}: TopNavProps) {
  const searchInert = !onSearchClick;
  const notificationsInert = !onNotificationsClick;
  const breadcrumbItems: BreadcrumbItem[] = crumbs.map((crumb) => ({
    href: crumb.href,
    label: crumb.label,
  }));
  const trailingMeta = crumbs.length > 0 ? crumbs[crumbs.length - 1]?.meta : undefined;

  return (
    <header
      style={
        {
          "--top-nav-status-ring": statusRingColor ?? "var(--color-canvas)",
        } as React.CSSProperties
      }
      className={cn(
        "sticky top-0 z-20 flex h-11 items-center gap-3 border-b border-border-soft bg-surface/85 px-4 backdrop-blur",
        className,
      )}
    >
      <div className="min-w-0 flex flex-1 items-center gap-2">
        {crumbs.length > 0 && <Breadcrumb items={breadcrumbItems} />}
        {trailingMeta && <Tag tone="neutral">{trailingMeta}</Tag>}
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        {showSearch && (
          <button
            type="button"
            onClick={onSearchClick}
            disabled={searchInert}
            aria-disabled={searchInert || undefined}
            data-preview={searchInert || undefined}
            className={cn(
              "inline-flex h-7 items-center gap-2 rounded-md border border-border-soft bg-surface px-2 text-[12px] text-tertiary press-feedback outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
              searchInert
                ? "cursor-default opacity-60"
                : "hover:border-border-default hover:text-secondary",
            )}
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Search</span>
            {!searchInert && <Kbd className="ml-2">⌘K</Kbd>}
          </button>
        )}
        {actions.map((a) => {
          const Icon = a.icon;
          const inert = !a.onClick;
          return (
            <button
              key={a.id}
              type="button"
              onClick={a.onClick}
              disabled={inert}
              aria-disabled={inert || undefined}
              aria-label={a.label}
              data-preview={inert || undefined}
              className={cn(
                "relative inline-grid h-7 w-7 place-items-center rounded-full text-icon-muted press-feedback outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                inert
                  ? "cursor-default opacity-60"
                  : "hover:bg-surface-hover hover:text-icon",
              )}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
              {a.badge !== undefined && a.badge > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-3.5 min-w-[14px] animate-in place-items-center rounded-full bg-accent-strong px-1 text-[10px] font-semibold tabular-nums text-inverse fade-in-0 zoom-in-75 duration-200 ease-out-quint motion-reduce:animate-none">
                  {a.badge}
                </span>
              )}
            </button>
          );
        })}
        {showNotifications && (
          <button
            type="button"
            onClick={onNotificationsClick}
            disabled={notificationsInert}
            aria-disabled={notificationsInert || undefined}
            aria-label="Notifications"
            data-preview={notificationsInert || undefined}
            className={cn(
              "relative inline-grid h-7 w-7 place-items-center rounded-full text-icon-muted press-feedback outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
              notificationsInert
                ? "cursor-default opacity-60"
                : "hover:bg-surface-hover hover:text-icon",
            )}
          >
            <Bell className="h-3.5 w-3.5" strokeWidth={1.8} />
            {notificationsCount !== undefined && notificationsCount > 0 && (
              // Badge pops in only when the count crosses 0 → n (conditional
              // mount); quiet zoom, never from scale(0).
              <span className="absolute -right-0.5 -top-0.5 grid h-3.5 min-w-[14px] animate-in place-items-center rounded-full bg-danger-strong px-1 text-[10px] font-semibold tabular-nums text-inverse fade-in-0 zoom-in-75 duration-200 ease-out-quint motion-reduce:animate-none">
                {notificationsCount}
              </span>
            )}
          </button>
        )}
        {rightSlot}
        {user && (
          <div className="relative ml-1">
            <span
              role="img"
              // Fold presence into the name so status isn't colour-only, and
              // drop the aria-hidden that was suppressing the label entirely.
              aria-label={`${user.name}, ${
                (user.status ?? "online") === "online"
                  ? "Online"
                  : user.status === "away"
                    ? "Away"
                    : "Busy"
              }`}
              className={cn(
                "block h-2 w-2 rounded-full ring-2 ring-[var(--top-nav-status-ring)]",
                (user.status ?? "online") === "online" && "bg-success-strong",
                user.status === "away" && "bg-warning-fg",
                user.status === "busy" && "bg-danger-strong",
              )}
            />
          </div>
        )}
      </div>
    </header>
  );
}
