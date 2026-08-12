import * as React from "react";
import { cn } from "@/lib/utils";

export interface StatusBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Left-aligned slot — typically the branch chip and connection indicator. */
  leading?: React.ReactNode;
  /** Right-aligned slot — typically the active file path or cursor position. */
  trailing?: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * StatusBar — the 28px bar pinned to the bottom of the IDE window. Two slots
 * (leading, trailing) over a 1px top border, at 12px text. Pure layout.
 */
export function StatusBar({
  leading,
  trailing,
  className,
  ref,
  ...props
}: StatusBarProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "flex h-7 items-center justify-between gap-3 border-t border-border-soft bg-canvas px-3 text-[12px] text-secondary",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-3">{leading}</div>
      <div className="flex min-w-0 items-center gap-3">{trailing}</div>
    </div>
  );
}

/**
 * StatusBarPath — monospace, quietened path text for the status bar. The `cn`
 * helper lets callers tweak truncation or colour while keeping the mono base.
 */
export function StatusBarPath({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  ref?: React.Ref<HTMLSpanElement>;
}) {
  return (
    <span
      ref={ref}
      className={cn("truncate font-mono text-[12px] text-tertiary", className)}
      {...props}
    />
  );
}
