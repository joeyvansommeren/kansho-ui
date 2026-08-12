"use client";

import * as React from "react";
import {
  BarChart3,
  Bot,
  ChevronRight,
  CircleHelp,
  Code2,
  History,
  LayoutDashboard,
  LayoutGrid,
  MessagesSquare,
  Search,
  Settings as SettingsIcon,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import {
  AppShell,
  AppShellContent,
  AppShellHeader,
} from "@/components/shell/app-shell";
import { SideNav } from "@/components/shell/side-nav";
import { cn } from "@/lib/utils";

/**
 * The canonical demo shell.
 *
 * Every workflow sample under /samples/* renders inside this — the inset
 * AppShell card framed by one shared product nav. The nav items link to the
 * real sample routes, so the nav doubles as a demo switcher and the whole set
 * reads as a single product rather than a row of disconnected pages.
 *
 * A demo only declares three things: which nav item is `active`, its header
 * `breadcrumb`, and any header `actions`. Page body goes in children.
 */

export type DemoNavKey =
  | "dashboard"
  | "sessions"
  | "conversations"
  | "agents"
  | "code"
  | "workflows"
  | "operations"
  | "analytics"
  | "settings";

interface NavEntry {
  key: DemoNavKey;
  label: string;
  icon: LucideIcon;
  href: string;
  badge?: string | number;
  status?: "live" | "warning" | "danger";
}

// Single source of truth for the product nav. Each entry points at a real
// sample route, so the canonical nav is also a working demo switcher.
const NAV_PLATFORM: NavEntry[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/samples/agent-dashboard" },
  { key: "sessions", label: "Sessions", icon: History, href: "/samples/session-overview", badge: 12 },
  { key: "conversations", label: "Conversations", icon: MessagesSquare, href: "/samples/conversational-agent" },
  { key: "agents", label: "Agents", icon: Bot, href: "/samples/agent-workspace", status: "live" },
  { key: "code", label: "Code", icon: Code2, href: "/samples/code-agent" },
  { key: "workflows", label: "Workflows", icon: Workflow, href: "/samples/workflow-builder" },
  { key: "operations", label: "Operations", icon: LayoutGrid, href: "/samples/agent-operations-board" },
];

const NAV_MANAGE: NavEntry[] = [
  { key: "analytics", label: "Analytics", icon: BarChart3, href: "/samples/settings-analytics" },
  { key: "settings", label: "Settings", icon: SettingsIcon, href: "/samples/app-shell" },
];

function toItems(entries: NavEntry[], active: DemoNavKey) {
  return entries.map((e) => ({
    id: e.key,
    label: e.label,
    icon: e.icon,
    href: e.href,
    badge: e.badge,
    status: e.status,
    active: e.key === active,
  }));
}

function DemoSideNav({ active }: { active: DemoNavKey }) {
  return (
    <SideNav
      className="border-r-0"
      width={244}
      collapsible={false}
      workspace={{ name: "Kanshō", initials: "K", role: "Agent platform" }}
      sections={[
        {
          id: "search",
          items: [{ id: "search", label: "Search", icon: Search }],
        },
        {
          id: "platform",
          label: "Platform",
          items: toItems(NAV_PLATFORM, active),
        },
        {
          id: "manage",
          label: "Manage",
          items: toItems(NAV_MANAGE, active),
        },
      ]}
      footer={
        <div className="flex items-center justify-between rounded-md px-2 py-1 text-[12px] text-secondary hover:bg-surface">
          <span className="inline-flex items-center gap-2">
            <CircleHelp className="h-3.5 w-3.5 text-icon-muted" strokeWidth={1.8} />
            Help &amp; docs
          </span>
        </div>
      }
    />
  );
}

export interface DemoShellProps {
  /** Which nav item is highlighted. */
  active: DemoNavKey;
  /** Header breadcrumb. Last crumb renders as the current page. */
  breadcrumb: { label: string; href?: string }[];
  /** Optional right-aligned header actions (buttons, run controls, …). */
  actions?: React.ReactNode;
  /** Optional page title rendered at the top of the content well. */
  title?: string;
  /** Optional page description under the title. */
  description?: string;
  /**
   * Full-bleed mode: skip the centered, padded content well and hand the card
   * body straight to the page. Use for app layouts (e.g. a canvas) that manage
   * their own width AND padding.
   */
  bleed?: boolean;
  /**
   * Wide mode: keep the padded content well but drop the 1040px max-width cap
   * so wide multi-column layouts (code agent, workflow builder) fill the card.
   */
  wide?: boolean;
  /** Extra classes on the centered content well (ignored when `bleed`). */
  contentClassName?: string;
  children: React.ReactNode;
}

export function DemoShell({
  active,
  breadcrumb,
  actions,
  title,
  description,
  bleed = false,
  wide = false,
  contentClassName,
  children,
}: DemoShellProps) {
  return (
    <AppShell sidebar={<DemoSideNav active={active} />}>
      <AppShellHeader>
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-[13px] font-medium"
        >
          {breadcrumb.map((crumb, i) => {
            const last = i === breadcrumb.length - 1;
            return (
              <React.Fragment key={`${crumb.label}-${crumb.href ?? ""}`}>
                {i > 0 && (
                  <ChevronRight
                    className="h-3 w-3 shrink-0 text-tertiary"
                    strokeWidth={1.8}
                    aria-hidden
                  />
                )}
                {crumb.href && !last ? (
                  <a
                    href={crumb.href}
                    className="truncate rounded-sm text-secondary transition-colors duration-150 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    {crumb.label}
                  </a>
                ) : (
                  <span className={last ? "truncate text-primary" : "truncate text-secondary"}>
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>
        {actions && (
          <div className="ml-auto flex items-center gap-1.5">{actions}</div>
        )}
      </AppShellHeader>

      <AppShellContent>
        {bleed ? (
          children
        ) : (
          <div
            className={cn(
              "mx-auto w-full px-8 py-8",
              wide ? "max-w-none" : "max-w-[1040px]",
              contentClassName,
            )}
          >
            {(title || description) && (
              <header className="mb-8">
                {title && (
                  <h1 className="text-balance text-[20px] font-semibold tracking-[-0.2px] text-primary">
                    {title}
                  </h1>
                )}
                {description && (
                  <p className="mt-1 max-w-[64ch] text-pretty text-[13px] leading-[18px] text-secondary">
                    {description}
                  </p>
                )}
              </header>
            )}
            {children}
          </div>
        )}
      </AppShellContent>
    </AppShell>
  );
}
