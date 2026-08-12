import * as React from "react";
import { cn } from "@/lib/utils";
export { Breadcrumb } from "@/components/ui/breadcrumb";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  meta?: { label: string; value: React.ReactNode }[];
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  tabs?: {
    id: string;
    label: string;
    active?: boolean;
    /** Route destination — renders an anchor with aria-current="page". */
    href?: string;
    /** In-page view switch — renders a button with aria-current="true". */
    onSelect?: () => void;
    count?: number;
  }[];
  density?: "default" | "compact";
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  meta,
  badge,
  actions,
  tabs,
  density = "default",
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("border-b border-border-soft bg-surface", className)}>
      <div
        className={cn(
          "flex items-start justify-between gap-6 px-6",
          density === "compact" ? "py-3" : "py-4",
        )}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1
              className={cn(
                "truncate font-semibold tracking-[-0.2px] text-primary",
                density === "compact" ? "text-[15px]" : "text-[18px]",
              )}
            >
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <p className="mt-1 max-w-[80ch] text-pretty text-[12px] text-secondary">
              {subtitle}
            </p>
          )}
          {meta && meta.length > 0 && (
            <dl className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              {meta.map((m) => (
                <div key={m.label} className="flex items-center gap-1.5">
                  <dt className="text-[11px] uppercase tracking-[0.04em] text-tertiary">
                    {m.label}
                  </dt>
                  <dd className="text-[12px] font-medium tabular-nums text-secondary">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>
      {tabs && tabs.length > 0 && (
        <div className="-mb-px flex items-center gap-0 px-4">
          {tabs.map((t) => {
            const tabClass = cn(
              "inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-[12px] font-medium transition-colors duration-150",
              t.active
                ? // §19: the active-tab indicator is the 2px accent underline.
                  "border-accent text-primary"
                : "border-transparent text-tertiary",
            );
            const inner = (
              <>
                {t.label}
                {t.count !== undefined && (
                  <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-secondary">
                    {t.count}
                  </span>
                )}
              </>
            );

            // A tab with a destination is route navigation (aria-current="page").
            if (t.href) {
              return (
                <a
                  key={t.id}
                  href={t.href}
                  aria-current={t.active ? "page" : undefined}
                  className={cn(tabClass, !t.active && "hover:text-secondary")}
                >
                  {inner}
                </a>
              );
            }

            // A tab with a handler switches the view in place
            // (aria-current="true"), not the route.
            if (t.onSelect) {
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={t.onSelect}
                  aria-current={t.active ? "true" : undefined}
                  className={cn(tabClass, !t.active && "hover:text-secondary")}
                >
                  {inner}
                </button>
              );
            }

            // No destination and no handler: an inert static preview, not a
            // link that silently jumps to page top.
            return (
              <span
                key={t.id}
                role="presentation"
                data-preview
                aria-current={t.active ? "true" : undefined}
                className={cn(tabClass, "cursor-default")}
              >
                {inner}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
