import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A labelled grouping inside a runtime panel tab. Quiet uppercase caption with
 * an optional trailing count, used by the process and files/context lists.
 */
export function RuntimeSection({
  title,
  count,
  children,
  className,
}: {
  title: string;
  count?: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("px-3 py-3", className)}>
      <div className="mb-2 flex items-center gap-1.5">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.06em] text-tertiary">
          {title}
        </h3>
        {count !== undefined && (
          <span className="text-[10px] font-medium tabular-nums text-tertiary">
            {count}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1.5">{children}</div>
    </section>
  );
}
