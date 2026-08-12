"use client";

import * as React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";

export interface InlineConfirmButtonProps {
  onConfirm: () => void;
  idleLabel: React.ReactNode;
  confirmLabel?: React.ReactNode;
  size?: ButtonProps["size"];
  className?: string;
  /** Stable accessible name — useful when `idleLabel` is icon-only. */
  "aria-label"?: string;
  /** Auto-revert to idle after this many ms in "confirming". Default 4000. */
  resetMs?: number;
  disabled?: boolean;
}

/**
 * Two-click destructive action: first click arms the button (danger fill,
 * confirm label), second click fires. Auto-resets after `resetMs` and
 * cancels on Escape.
 */
export function InlineConfirmButton({
  onConfirm,
  idleLabel,
  confirmLabel = "Confirm?",
  size = "xs",
  className,
  "aria-label": ariaLabel,
  resetMs = 4000,
  disabled = false,
}: InlineConfirmButtonProps) {
  const [armed, setArmed] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = React.useCallback(() => {
    setArmed(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleClick = React.useCallback(() => {
    if (armed) {
      reset();
      onConfirm();
    } else {
      setArmed(true);
      timerRef.current = setTimeout(reset, resetMs);
    }
  }, [armed, onConfirm, reset, resetMs]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape" && armed) {
        e.stopPropagation();
        reset();
      }
    },
    [armed, reset],
  );

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <>
      <Button
        variant={armed ? "destructive" : "ghost"}
        size={size}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-pressed={armed}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={className}
      >
        {/* Keyed remount so the incoming label enters with a 2px blur-masked
            fade (ease-swap) instead of a doubled raw text swap; the fill
            change ghost->destructive transitions via the button itself. */}
        <span
          key={armed ? "confirm" : "idle"}
          className="inline-block animate-in fade-in-0 blur-in-2 duration-200 ease-swap motion-reduce:animate-none"
        >
          {armed ? confirmLabel : idleLabel}
        </span>
      </Button>
      {/* Announce the armed state to assistive tech, since it changes in place. */}
      <span className="sr-only" aria-live="assertive">
        {armed ? "Armed. Activate again to confirm." : ""}
      </span>
    </>
  );
}
