import * as React from "react";
import { cn } from "@/lib/utils";

export interface LegendItem {
  id: string;
  label: string;
  swatch: React.ReactNode;
}

export function Legend({
  items,
  className,
}: {
  items: LegendItem[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        // shadow-card already carries a 1px ring — a border on top would
        // double the frame (design.md §14), so the shadow is the only edge.
        "flex flex-wrap items-center gap-3 rounded-md bg-surface/90 px-2.5 py-1.5 text-[11px] text-secondary shadow-card backdrop-blur",
        className,
      )}
    >
      {items.map((item) => (
        <span key={item.id} className="inline-flex items-center gap-1">
          {item.swatch}
          {item.label}
        </span>
      ))}
    </div>
  );
}
