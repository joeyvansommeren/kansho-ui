"use client";

import { use } from "react";
import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DisclosureContextValue {
  open: boolean;
  contentId: string;
  toggle: () => void;
}

const DisclosureContext = React.createContext<DisclosureContextValue | null>(null);

function useDisclosureContext() {
  const context = use(DisclosureContext);
  if (!context) {
    throw new Error("Disclosure components must be used within <Disclosure>.");
  }
  return context;
}

export interface DisclosureProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
}

export function Disclosure({
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
}: DisclosureProps) {
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const resolvedOpen = isControlled ? open : internalOpen;
  const contentId = React.useId();

  const toggle = React.useCallback(() => {
    const next = !resolvedOpen;
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  }, [isControlled, onOpenChange, resolvedOpen]);

  // Memoized so trigger and content only re-render when the disclosure state
  // actually changes, not because every parent render minted a fresh object.
  const contextValue = React.useMemo(
    () => ({ open: resolvedOpen, contentId, toggle }),
    [resolvedOpen, contentId, toggle],
  );

  return (
    <DisclosureContext.Provider value={contextValue}>
      <div className={className}>{children}</div>
    </DisclosureContext.Provider>
  );
}

export function DisclosureTrigger({
  children,
  className,
  chevronClassName,
  hideChevron = false,
}: {
  children: React.ReactNode;
  className?: string;
  chevronClassName?: string;
  hideChevron?: boolean;
}) {
  const { open, contentId, toggle } = useDisclosureContext();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={open}
      aria-controls={contentId}
      className={cn(
        "outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        className,
      )}
    >
      {children}
      {!hideChevron && (
        <ChevronRight
          className={cn(
            // Tracks the content's 200ms expand so chevron and panel move
            // as one gesture.
            "h-3.5 w-3.5 shrink-0 text-icon-muted transition-transform duration-200 ease-in-out-strong",
            open && "rotate-90",
            chevronClassName,
          )}
          strokeWidth={1.8}
        />
      )}
    </button>
  );
}

export function DisclosureContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { open, contentId } = useDisclosureContext();
  if (!open) return null;
  return (
    // Enter-only expand: grid-template-rows 0fr→1fr on mount. The exit stays
    // an instant unmount — consumers (and their tests) rely on content
    // absence after collapse, so only the entrance animates.
    <div id={contentId} className={cn("grid animate-disclosure-down", className)}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
