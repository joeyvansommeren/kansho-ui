import * as React from "react";
import Link from "next/link";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
  ellipsis?: boolean;
  icon?: React.ReactNode;
  collapsedItems?: Array<{ label: React.ReactNode; href?: string }>;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  size?: "sm" | "md";
  className?: string;
}

export function Breadcrumb({
  items,
  separator,
  size = "sm",
  className,
}: BreadcrumbProps) {
  const textSize = size === "md" ? "text-[14px]" : "text-[12px]";
  const iconSize = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex min-w-0 items-center gap-1.5", textSize, className)}
    >
      {items.map((item, index) => {
        const isCurrent = index === items.length - 1;
        const content = (
          <>
            {item.ellipsis ? (
              <MoreHorizontal className={cn(iconSize, "text-tertiary")} />
            ) : (
              item.icon
            )}
            {!item.ellipsis && (
              <span className="truncate">{item.label}</span>
            )}
          </>
        );

        return (
          <React.Fragment key={`${index}-${String(item.label)}`}>
            {index > 0 && (
              <span
                aria-hidden
                className="shrink-0 select-none text-tertiary"
              >
                {separator ?? "/"}
              </span>
            )}
            {item.ellipsis && item.collapsedItems && item.collapsedItems.length > 0 ? (
              <PopoverPrimitive.Root>
                <PopoverPrimitive.Trigger asChild>
                  <button
                    type="button"
                    aria-label="Show collapsed breadcrumb items"
                    className="-mx-0.5 -my-0.5 inline-flex min-w-0 items-center gap-1.5 rounded-sm px-1 py-0.5 font-medium text-secondary outline-none transition-colors duration-150 hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50 data-[state=open]:bg-surface-hover data-[state=open]:text-primary"
                  >
                    {content}
                  </button>
                </PopoverPrimitive.Trigger>
                <PopoverPrimitive.Portal>
                  <PopoverPrimitive.Content
                    align="start"
                    sideOffset={6}
                    className="z-50 min-w-[180px] origin-(--radix-popover-content-transform-origin) rounded-md bg-surface p-1 shadow-elevated outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-200 data-[state=open]:ease-out-quint data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-[130ms] motion-reduce:animate-none!"
                  >
                    <ul className="space-y-0.5">
                      {item.collapsedItems.map((collapsed, collapsedIndex) => (
                        <li key={`${collapsedIndex}-${String(collapsed.label)}`}>
                          {collapsed.href ? (
                            <Link
                              href={collapsed.href}
                              className="block rounded-sm px-2 py-1.5 text-[12px] font-medium text-secondary outline-none transition-colors hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                            >
                              {collapsed.label}
                            </Link>
                          ) : (
                            <span className="block rounded-sm px-2 py-1.5 text-[12px] font-medium text-secondary">
                              {collapsed.label}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </PopoverPrimitive.Content>
                </PopoverPrimitive.Portal>
              </PopoverPrimitive.Root>
            ) : item.href && !isCurrent ? (
              <Link
                href={item.href}
                className={cn(
                  "inline-flex min-w-0 items-center gap-1.5 rounded-sm font-medium text-secondary outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50",
                  item.ellipsis && "px-0.5",
                )}
              >
                {content}
              </Link>
            ) : (
              <span
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "inline-flex min-w-0 items-center gap-1.5 font-medium",
                  isCurrent ? "text-primary" : "text-secondary",
                )}
              >
                {content}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
