"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const baseItem =
  "inline-flex h-7 min-w-7 items-center justify-center rounded-sm px-2 text-[12px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent/50";

const inactive =
  "text-secondary hover:bg-surface-hover hover:text-primary";

// Selection is semantic, so the current page binds the accent-soft tint
// rather than reusing the hover grey (which made active == hover).
const active =
  "bg-accent-soft text-accent-strong";

const disabled =
  "text-disabled pointer-events-none";

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  page: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  /** how many siblings to show on each side of the current page */
  siblings?: number;
  /** how many boundary pages always shown */
  boundaries?: number;
  hidePrevNext?: boolean;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  siblings = 1,
  boundaries = 1,
  hidePrevNext = false,
  className,
  ...props
}: PaginationProps) {
  const items = React.useMemo(
    () => buildRange(page, totalPages, siblings, boundaries),
    [page, totalPages, siblings, boundaries],
  );

  const go = (next: number) => {
    if (next < 1 || next > totalPages || next === page) return;
    onPageChange?.(next);
  };

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      {!hidePrevNext && (
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => go(page - 1)}
          disabled={page <= 1}
          className={cn(baseItem, page <= 1 ? disabled : inactive)}
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
      )}
      {items.map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden
            className="grid h-7 w-7 place-items-center text-tertiary"
          >
            <MoreHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            onClick={() => go(item)}
            className={cn(
              baseItem,
              "tabular-nums",
              item === page ? active : inactive,
            )}
          >
            {item}
          </button>
        ),
      )}
      {!hidePrevNext && (
        <button
          type="button"
          aria-label="Next page"
          onClick={() => go(page + 1)}
          disabled={page >= totalPages}
          className={cn(baseItem, page >= totalPages ? disabled : inactive)}
        >
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
      )}
    </nav>
  );
}

export interface PaginationCompactProps {
  page: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

export function PaginationCompact({
  page,
  totalPages,
  onPageChange,
  className,
}: PaginationCompactProps) {
  const go = (next: number) => {
    if (next < 1 || next > totalPages || next === page) return;
    onPageChange?.(next);
  };

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center gap-1.5 text-[12px]", className)}
    >
      <button
        type="button"
        aria-label="Previous page"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        className={cn(baseItem, page <= 1 ? disabled : inactive)}
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
      </button>
      <span className="text-secondary tabular-nums">
        Page <span className="font-medium text-primary">{page}</span> of{" "}
        <span className="text-primary">{totalPages}</span>
      </span>
      <button
        type="button"
        aria-label="Next page"
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        className={cn(baseItem, page >= totalPages ? disabled : inactive)}
      >
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
      </button>
    </nav>
  );
}

type Item = number | "ellipsis";

function buildRange(
  page: number,
  total: number,
  siblings: number,
  boundaries: number,
): Item[] {
  const totalNumbers = boundaries * 2 + siblings * 2 + 3;
  if (total <= totalNumbers) {
    return range(1, total);
  }

  const leftSibling = Math.max(page - siblings, boundaries + 2);
  const rightSibling = Math.min(page + siblings, total - boundaries - 1);

  const showLeftEllipsis = leftSibling > boundaries + 2;
  const showRightEllipsis = rightSibling < total - boundaries - 1;

  const result: Item[] = [];

  result.push(...range(1, boundaries));

  if (!showLeftEllipsis) {
    result.push(...range(boundaries + 1, leftSibling - 1));
  } else {
    result.push("ellipsis");
  }

  result.push(...range(leftSibling, rightSibling));

  if (!showRightEllipsis) {
    result.push(...range(rightSibling + 1, total - boundaries));
  } else {
    result.push("ellipsis");
  }

  result.push(...range(total - boundaries + 1, total));

  return result;
}

function range(start: number, end: number): number[] {
  if (end < start) return [];
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}
