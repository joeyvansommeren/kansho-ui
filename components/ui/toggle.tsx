"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ToggleProps {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  size?: "sm" | "md";
  disabled?: boolean;
  "aria-label": string;
  className?: string;
  ref?: React.Ref<HTMLButtonElement>;
}

export function Toggle({
  checked,
  onCheckedChange,
  size = "md",
  disabled,
  className,
  ref,
  ...props
}: ToggleProps) {
  const dims =
    size === "sm"
      ? "h-4 w-7 [&_span]:h-3 [&_span]:w-3"
      : "h-5 w-9 [&_span]:h-4 [&_span]:w-4";
  const translate =
    size === "sm"
      ? checked
        ? "translate-x-3"
        : "translate-x-0.5"
      : checked
        ? "translate-x-4"
        : "translate-x-0.5";

  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        // Disabled convention: fill controls use the disabled tokens
        // (bg-surface-muted / text-disabled); text and nav rows use text-disabled
        // with no opacity. Composite surfaces whose fill is state-dependent and
        // can't take a single token — the toggle track, choice cards — use one
        // sanctioned opacity value, opacity-50, and only that value.
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-50",
        // after: extends the small switch to a 40x40 effective hit area. It
        // must receive pointer events to work; -z-10 keeps it below positioned
        // siblings so it cannot steal clicks from adjacent controls.
        "after:absolute after:left-1/2 after:top-1/2 after:-z-10 after:h-10 after:w-10 after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']",
        // Off-track carries a visible border so the state reads without relying
        // on thumb position alone (≥3:1 non-text contrast); on-track keeps its
        // filled look with no border.
        checked ? "border-transparent bg-primary" : "border-border-strong bg-surface-muted",
        dims,
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "pointer-events-none inline-block rounded-full bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-transform duration-150 ease-out",
          translate,
        )}
      />
    </button>
  );
}
