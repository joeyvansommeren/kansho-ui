import * as React from "react";
import { cn } from "@/lib/utils";

export interface AppShellProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Inset application shell.
 *
 * The outer frame is painted in the sidebar color. The sidebar sits flush
 * inside that frame on the left, and the main content area floats as a
 * rounded white card with a small gutter on the top, right, and bottom — so
 * the gray sidebar appears to wrap around the content.
 */
export function AppShell({ sidebar, children, className }: AppShellProps) {
  return (
    <div
      className={cn(
        "relative flex h-screen w-full bg-sidebar text-primary",
        className,
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-1.5 focus:text-[12px] focus:font-medium focus:text-inverse focus:outline-none focus:ring-2 focus:ring-accent/50"
      >
        Skip to main content
      </a>
      {sidebar}
      <div className="flex min-w-0 flex-1 py-2 pr-2">
        <div
          id="main-content"
          className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-lg bg-surface shadow-shell"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export interface AppShellHeaderProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Sticky header that lives inside the inset card. Use for the breadcrumb +
 * page actions row. Renders flush to the card's rounded corners and keeps
 * the border-bottom anchored when content scrolls.
 */
export function AppShellHeader({ children, className }: AppShellHeaderProps) {
  return (
    <header
      className={cn(
        "flex h-11 shrink-0 items-center gap-3 border-b border-border-soft bg-surface px-4",
        className,
      )}
    >
      {children}
    </header>
  );
}

export interface AppShellContentProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Scrollable content region inside the inset card. Padding lives here so the
 * card edges stay clean and a scrollbar appears inside the rounded corners.
 */
export function AppShellContent({
  children,
  className,
}: AppShellContentProps) {
  return (
    <main className={cn("flex-1 overflow-y-auto", className)}>
      {children}
    </main>
  );
}
