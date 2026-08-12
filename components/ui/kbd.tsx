import * as React from "react";
import { cn } from "@/lib/utils";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  ref?: React.Ref<HTMLElement>;
}

/**
 * Keyboard shortcut chip — the single source for the shortcut-hint pill used
 * in search fields, command inputs, the command palette, and the top nav.
 * Presentational only: wrap it in a real <button> when the hint is clickable.
 */
export function Kbd({ className, children, ref, ...props }: KbdProps) {
  return (
    <kbd
      ref={ref}
      className={cn(
        "rounded-sm border border-border-soft bg-surface-hover px-1 text-[10px] font-medium text-tertiary",
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  );
}
