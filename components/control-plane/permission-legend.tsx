import * as React from "react";
import { cn } from "@/lib/utils";
import { Legend } from "@/components/ui/legend";

export interface PermissionLegendItem {
  id: string;
  label: string;
  /** Lucide icon reused from the matrix's own meta map. */
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  /** Tint fill class — must be an alpha-encoded token. */
  bg: string;
  /** Foreground / icon colour class. */
  fg: string;
}

/**
 * Shared legend for the permission matrices. Both `PermissionScopeMap` and
 * `PermissionBoundaryInspector` render this so their keys read as one grammar —
 * a small tinted swatch holding the state icon, uppercase mono label. Each
 * matrix keeps its own vocabulary (decision mode vs grant tone) and simply
 * feeds its meta map in as items.
 */
export function PermissionLegend({
  items,
  className,
}: {
  items: PermissionLegendItem[];
  className?: string;
}) {
  return (
    <Legend
      className={cn(
        // The matrices already own their border + surface, so the legend
        // drops the standalone chrome and sits flush in the footer.
        "border-0 bg-transparent p-0 text-[10px] uppercase tracking-[0.06em] shadow-none backdrop-blur-0",
        className,
      )}
      items={items.map((item) => {
        const { Icon } = item;
        return {
          id: item.id,
          label: item.label,
          swatch: (
            <span
              className={cn(
                "inline-grid h-3.5 w-3.5 place-items-center rounded-sm",
                item.bg,
                item.fg,
              )}
            >
              <Icon className="h-2 w-2" strokeWidth={2.4} aria-hidden="true" />
            </span>
          ),
        };
      })}
    />
  );
}
