import * as React from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/loaders/spinner";
import type { StatusType } from "./status-types";
import { STATUS_ICON, STATUS_LABEL, STATUS_TINT } from "./status-meta";

export type ToolStatus = StatusType;

export interface StatusPillProps {
  status: ToolStatus;
  label?: string;
  className?: string;
}

/**
 * Stacking order for the cross-fading status icons. "running" leads so the
 * BrailleLoader stays the first child in the DOM — the pill's primary live
 * indicator, matching the StatusGlyph convention.
 */
const NON_RUNNING_ORDER: Exclude<ToolStatus, "running">[] = [
  "pending",
  "success",
  "error",
  "skipped",
  "paused",
];

export function StatusPill({ status, label, className }: StatusPillProps) {
  const tint = STATUS_TINT[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] transition-colors",
        tint.bg,
        tint.fg,
        className,
      )}
    >
      {/* All status layers stay mounted and cross-fade via icon-swap, so a pill
          moving pending→running→success changes state without a pop. Running is
          the BrailleLoader (the kit's signature spinner) via <Spinner>; the rest
          are their lucide icons. */}
      <span aria-hidden="true" className="relative grid h-2.5 w-2.5 shrink-0 place-items-center">
        <span
          className={cn(
            "absolute inset-0 grid place-items-center icon-swap-state",
            status === "running" ? "icon-swap-active" : "icon-swap-inactive",
          )}
        >
          {/* Kept mounted for the cross-fade but frozen while inactive so idle
              pills don't run an animation interval. Colour is inherited. */}
          <Spinner size="xs" paused={status !== "running"} />
        </span>
        {NON_RUNNING_ORDER.map((s) => {
          const SwapIcon = STATUS_ICON[s];
          return (
            <SwapIcon
              key={s}
              className={cn(
                "absolute inset-0 h-2.5 w-2.5 icon-swap-state",
                s === status ? "icon-swap-active" : "icon-swap-inactive",
              )}
              strokeWidth={2.4}
            />
          );
        })}
      </span>
      {label ?? STATUS_LABEL[status]}
    </span>
  );
}
