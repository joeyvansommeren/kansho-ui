"use client";

import * as React from "react";
import { ChevronDown, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/loaders/skeleton";
import { Checkbox } from "@/components/ui/checkbox";

type RowKey = string | number;

export interface DataTableColumn<T> {
  id: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  width?: string | number;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  monospace?: boolean;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId?: (row: T, i: number) => string;
  density?: "comfortable" | "compact";
  hover?: boolean;
  onRowClick?: (row: T) => void;
  /**
   * Accessible action label for interactive rows — folded into the row's name
   * so screen readers announce the activation intent, not a bare "row".
   */
  getRowLabel?: (row: T) => string;
  /** Show skeleton rows in place of data. `true` renders 5; a number sets the count. */
  loading?: number | boolean;
  /** Opt-in leading checkbox column. Selection is keyed by row id, so it survives sorting. */
  selectable?: boolean;
  selectedKeys?: RowKey[];
  onSelectionChange?: (keys: RowKey[]) => void;
  sortBy?: { id: string; direction: "asc" | "desc" };
  onSort?: (id: string) => void;
  emptyLabel?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  caption?: string;
  /** Content rendered below the table inside the outer border. */
  footer?: React.ReactNode;
  /** Make the first column stick to the left edge on horizontal scroll. */
  stickyFirstColumn?: boolean;
  className?: string;
}

function getStableRowKey<T>(row: T, i: number, getRowId?: (row: T, i: number) => string): string | number {
  if (getRowId) {
    return getRowId(row, i);
  }
  if (typeof row === "object" && row !== null) {
    const candidate = (row as { id?: unknown; key?: unknown }).id ?? (row as { key?: unknown }).key;
    if (typeof candidate === "string" || typeof candidate === "number") {
      return candidate;
    }
  }
  return i;
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  density = "comfortable",
  hover = true,
  onRowClick,
  getRowLabel,
  loading = false,
  selectable = false,
  selectedKeys,
  onSelectionChange,
  sortBy,
  onSort,
  emptyLabel = "No rows.",
  emptyActionLabel,
  onEmptyAction,
  caption,
  footer,
  stickyFirstColumn = false,
  className,
}: DataTableProps<T>) {
  const cellPad = density === "compact" ? "px-3 py-1.5" : "px-3 py-2.5";
  const loadingRows = typeof loading === "number" ? Math.max(0, loading) : loading ? 5 : 0;
  const isLoading = loadingRows > 0;
  const totalColumns = columns.length + (selectable ? 1 : 0);

  const rowKeys = rows.map((row, i) => getStableRowKey(row, i, getRowId));
  const selected = React.useMemo(() => new Set<RowKey>(selectedKeys ?? []), [selectedKeys]);
  const allSelected = rowKeys.length > 0 && rowKeys.every((k) => selected.has(k));
  const someSelected = !allSelected && rowKeys.some((k) => selected.has(k));
  const headerChecked: boolean | "indeterminate" = allSelected
    ? true
    : someSelected
      ? "indeterminate"
      : false;

  const toggleAll = () => onSelectionChange?.(allSelected ? [] : rowKeys);
  const toggleRow = (key: RowKey) => {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onSelectionChange?.([...next]);
  };

  const shouldWarnIndexFallback = React.useMemo(
    () => process.env.NODE_ENV !== "production" && !getRowId && rows.some((row, i) => getStableRowKey(row, i, getRowId) === i),
    [getRowId, rows],
  );

  React.useEffect(() => {
    if (!shouldWarnIndexFallback) return;
    console.warn(
      "DataTable: using index-based row keys. Provide getRowId (preferred) or stable row.id/row.key to avoid key churn on reorder.",
    );
  }, [shouldWarnIndexFallback]);

  const captionBlock = caption ? (
    <div
      aria-hidden="true"
      className="border-b border-border-soft bg-surface-hover px-3 py-2 text-left text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary"
    >
      {caption}
    </div>
  ) : null;

  const tableEl = (
    <table className="w-full border-collapse text-left">
      {caption && <caption className="sr-only">{caption}</caption>}
      <thead>
          <tr className="border-b border-border-soft text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
            {selectable && (
              <th scope="col" className={cn(cellPad, "w-0")}>
                <Checkbox
                  checked={headerChecked}
                  onCheckedChange={toggleAll}
                  disabled={isLoading || rows.length === 0}
                  aria-label={allSelected ? "Deselect all rows" : "Select all rows"}
                />
              </th>
            )}
            {columns.map((col, colIdx) => {
              const sortActive = sortBy?.id === col.id;
              const isSticky = stickyFirstColumn && colIdx === 0;
              return (
                <th
                  key={col.id}
                  scope="col"
                  aria-sort={
                    col.sortable
                      ? sortActive
                        ? sortBy.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                      : undefined
                  }
                  style={{ width: col.width }}
                  className={cn(
                    cellPad,
                    "font-medium",
                    col.align === "right" && "text-right",
                    col.align === "center" && "text-center",
                    isSticky &&
                      "sticky left-0 z-[1] bg-surface after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-border-soft",
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => onSort?.(col.id)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-sm outline-none transition-colors hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50",
                        sortActive && "text-secondary",
                      )}
                    >
                      {col.header}
                      {/* One chevron that rotates for direction — swaps read
                          calmer than exchanging two glyphs (§16 ease-swap). */}
                      <ChevronDown
                        aria-hidden
                        className={cn(
                          "h-3 w-3 shrink-0 transition-[transform,opacity] duration-150 ease-swap motion-reduce:transition-none",
                          sortActive ? "opacity-100" : "opacity-40",
                          sortActive && sortBy.direction === "asc" && "rotate-180",
                        )}
                        strokeWidth={2}
                      />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: loadingRows }).map((_, r) => (
              <tr key={`skeleton-${r}`} className="border-b border-border-soft last:border-b-0">
                {selectable && (
                  <td className={cellPad}>
                    <Skeleton shape="rect" width={16} height={16} />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.id} className={cellPad}>
                    <Skeleton
                      shape="text"
                      width={col.align === "right" ? "40%" : "60%"}
                      className={cn(col.align === "right" && "ml-auto")}
                    />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={totalColumns} className="px-3 py-8 text-center text-[12px] text-tertiary">
                <div className="flex flex-col items-center gap-1.5">
                  <Table2 className="h-4 w-4 text-icon-muted" strokeWidth={1.8} />
                  <span className="text-pretty">{emptyLabel}</span>
                  {onEmptyAction && emptyActionLabel && (
                    <button
                      type="button"
                      onClick={onEmptyAction}
                      className="mt-1 rounded-sm px-2 py-1 text-[11px] font-medium text-accent outline-none transition-colors hover:bg-surface-hover hover:text-accent-strong focus-visible:ring-2 focus-visible:ring-accent/50"
                    >
                      {emptyActionLabel}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ) : (
            rows.map((row, i) => {
              const key = getStableRowKey(row, i, getRowId);
              const interactive = !!onRowClick;
              const handleActivate = (
                e: React.SyntheticEvent<HTMLTableRowElement>,
              ) => {
                if (!onRowClick) return;
                // Suppress double-fire when the user interacts with a control
                // nested inside the row (button, link, input, etc.).
                const target = e.target as HTMLElement;
                if (
                  target.closest(
                    'button, a, input, select, textarea, label, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="menuitem"]',
                  )
                ) {
                  return;
                }
                onRowClick(row);
              };
              return (
                <tr
                  key={key}
                  className={cn(
                    "border-b border-border-soft last:border-b-0",
                    hover && "transition-colors hover:bg-surface-hover",
                    interactive &&
                      "cursor-pointer focus-visible:bg-surface-hover focus-visible:[&>td:first-child]:border-l-2 focus-visible:[&>td:first-child]:border-l-accent",
                  )}
                  tabIndex={interactive ? 0 : undefined}
                  aria-label={interactive ? getRowLabel?.(row) : undefined}
                  onClick={interactive ? handleActivate : undefined}
                  onKeyDown={
                    interactive
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            // Same descendant-suppression as click.
                            const target = e.target as HTMLElement;
                            if (
                              target.closest(
                                'button, a, input, select, textarea, label, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="menuitem"]',
                              ) &&
                              target !== e.currentTarget
                            ) {
                              return;
                            }
                            e.preventDefault();
                            onRowClick?.(row);
                          }
                        }
                      : undefined
                  }
                >
                  {selectable && (
                    <td
                      className={cn(cellPad, "w-0")}
                      // Stop row activation when the click lands on the cell
                      // padding rather than the checkbox itself.
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        checked={selected.has(key)}
                        onCheckedChange={() => toggleRow(key)}
                        aria-label={
                          getRowLabel ? `Select ${getRowLabel(row)}` : "Select row"
                        }
                      />
                    </td>
                  )}
                  {columns.map((col, colIdx) => {
                    const isSticky = stickyFirstColumn && colIdx === 0;
                    return (
                    <td
                      key={col.id}
                      className={cn(
                        cellPad,
                        "text-[12px] text-secondary",
                        col.monospace && "font-mono tabular-nums",
                        // Right-aligned columns are numeric by convention —
                        // keep digits on a fixed grid even without monospace.
                        col.align === "right" && "text-right tabular-nums",
                        col.align === "center" && "text-center",
                        isSticky &&
                          "sticky left-0 z-[1] bg-surface after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-border-soft",
                      )}
                    >
                      {col.cell(row)}
                    </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
    </table>
  );

  return (
    <div className={cn("overflow-hidden rounded-lg border border-border-soft bg-surface", className)}>
      {captionBlock}
      {stickyFirstColumn ? (
        <div className="overflow-x-auto">{tableEl}</div>
      ) : (
        tableEl
      )}
      {footer}
    </div>
  );
}
