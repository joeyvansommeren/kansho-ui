import * as React from "react";
import Link from "next/link";
import { ComponentDocsNav } from "@/components/playground/component-docs-nav";
import { DocumentationOwnershipSections } from "@/components/playground/documentation-ownership";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { cn } from "@/lib/utils";

export interface PlaygroundShellProps {
  title: string;
  description?: string;
  breadcrumb?: { label: string; href?: string }[];
  children: React.ReactNode;
  documentation?: {
    /** Canonical catalogue paths owned by this page. */
    sourcePaths: readonly [string, ...string[]];
    /** Direct runtime packages or an explicit "None" value. */
    dependencies: readonly [string, ...string[]];
  };
  className?: string;
}

export function PlaygroundShell({
  title,
  description,
  breadcrumb,
  children,
  documentation,
  className,
}: PlaygroundShellProps) {
  return (
    <div className="min-h-screen bg-canvas text-primary">
      <header className="sticky top-0 z-30 border-b border-border-soft bg-canvas/85 backdrop-blur">
        <div className="flex h-11 items-center gap-3 px-4 lg:px-6">
          <Link
            href="/"
            className="rounded-sm text-[12px] font-medium text-secondary transition-colors duration-150 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            Kanshō
          </Link>
          {breadcrumb?.map((crumb) => (
            <React.Fragment key={`${crumb.label}-${crumb.href ?? "current"}`}>
              <span className="text-tertiary">/</span>
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="rounded-sm text-[12px] font-medium text-secondary transition-colors duration-150 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-[12px] font-medium text-primary">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div className="grid min-h-[calc(100vh-44px)] grid-cols-1 lg:grid-cols-[272px_minmax(0,1fr)]">
        <aside className="hidden border-r border-border-soft bg-canvas lg:block">
          <ComponentDocsNav
            className="sticky top-11 h-[calc(100vh-44px)] px-3 py-5"
            storageKey="component-docs-nav:desktop"
          />
        </aside>
        <div className="border-b border-border-soft bg-canvas px-4 py-3 lg:hidden">
          <ComponentDocsNav
            className="max-h-[220px] rounded-lg border border-border-soft bg-canvas p-2"
            storageKey="component-docs-nav:mobile"
          />
        </div>
        <main className={cn("min-w-0 px-5 py-8 lg:px-10 lg:py-10", className)}>
          <div className="mb-8 max-w-[880px]">
            <h1 className="text-balance text-[20px] font-semibold tracking-[-0.2px] text-primary">
              {title}
            </h1>
            {description && (
              <p className="mt-1 max-w-[64ch] text-pretty text-[13px] leading-[18px] text-secondary">
                {description}
              </p>
            )}
            <p
              data-doc-field="full-pack"
              className="mt-3 text-[11px] leading-[16px] text-tertiary"
            >
              Included in the single <code className="font-mono">kansho</code>{" "}
              full pack. Components are not offered as separate installs.
            </p>
            {documentation && (
              <dl className="mt-4 grid gap-3 rounded-lg border border-border-soft bg-surface px-4 py-3 text-[12px] sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-primary">Source</dt>
                  <dd className="mt-1 space-y-1 text-secondary">
                    {documentation.sourcePaths.map((sourcePath) => (
                      <code key={sourcePath} className="block font-mono text-[11px]">
                        {sourcePath}
                      </code>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-primary">Dependencies</dt>
                  <dd className="mt-1 space-y-1 text-secondary">
                    {documentation.dependencies.map((dependency) => (
                      <code key={dependency} className="block font-mono text-[11px]">
                        {dependency}
                      </code>
                    ))}
                  </dd>
                </div>
              </dl>
            )}
          </div>
          <div className="max-w-[1040px]">
            {children}
            <DocumentationOwnershipSections />
          </div>
        </main>
      </div>
    </div>
  );
}

export function Section({
  title,
  hint,
  children,
  className,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("mb-10", className)}>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-balance text-[13px] font-semibold uppercase tracking-[0.04em] text-tertiary">
          {title}
        </h2>
        {hint && (
          <span className="text-[11px] text-tertiary">{hint}</span>
        )}
      </div>
      {children}
    </section>
  );
}

export function StateGrid({
  items,
  cols = 4,
  emptyMessage,
  className,
}: {
  items: { label: string; node: React.ReactNode }[];
  cols?: 2 | 3 | 4 | 5;
  /** Explicit explanation when the component has no meaningful states. */
  emptyMessage?: string;
  className?: string;
}) {
  if (items.length === 0 && emptyMessage) {
    return (
      <p
        className={cn(
          "rounded-lg border border-border-soft bg-surface px-4 py-3 text-[12px] leading-[18px] text-secondary",
          className,
        )}
      >
        {emptyMessage}
      </p>
    );
  }

  const grid =
    cols === 5
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
      : cols === 4
        ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
        : cols === 3
          ? "grid-cols-2 sm:grid-cols-3"
          : "grid-cols-2";
  return (
    <div className={cn("grid gap-3", grid, className)}>
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col gap-3 rounded-lg border border-border-soft bg-surface p-4"
        >
          <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-tertiary">
            {item.label}
          </div>
          <div className="flex flex-1 items-center justify-center py-2">
            {item.node}
          </div>
        </div>
      ))}
    </div>
  );
}
