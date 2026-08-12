"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

type Side = "top" | "right" | "bottom" | "left";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: Side;
  delay?: number;
  className?: string;
}

/**
 * App-root provider. Rendered once in `app/layout.tsx` so that the
 * `skipDelayDuration` window is shared across every Tooltip in the tree.
 */
export function TooltipProvider({
  children,
  delayDuration = 200,
  skipDelayDuration = 500,
}: {
  children: React.ReactNode;
  delayDuration?: number;
  skipDelayDuration?: number;
}) {
  return (
    <TooltipPrimitive.Provider
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
    >
      {children}
    </TooltipPrimitive.Provider>
  );
}

export function Tooltip({
  content,
  children,
  side = "top",
  delay,
  className,
}: TooltipProps) {
  return (
    <TooltipPrimitive.Root delayDuration={delay}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className={cn(
            "z-50 max-w-[260px] text-pretty rounded-md bg-tooltip-bg px-2 py-1 text-[11px] font-medium text-inverse shadow-elevated",
            // Enter-only, origin-aware: grows from the trigger side on the
            // first (delayed) open; instant-open — within the provider's
            // skip-delay window — renders with no animation at all, so
            // sweeping across a toolbar feels immediate. Exit is a fast fade.
            "origin-(--radix-tooltip-content-transform-origin)",
            "data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[state=delayed-open]:duration-150 data-[state=delayed-open]:ease-out-quint",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-100",
            "motion-reduce:animate-none!",
            className,
          )}
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
