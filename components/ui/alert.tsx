"use client";

import * as React from "react";
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface AlertProps {
  tone?: "neutral" | "accent" | "success" | "warning" | "danger";
  title?: string;
  message: React.ReactNode;
  cta?: { label: string; onClick: () => void };
  onDismiss?: () => void;
  className?: string;
}

const TONE_MAP = {
  neutral: {
    Icon: Info,
    bg: "bg-surface-muted",
    border: "border-border-soft",
    icon: "text-secondary",
  },
  accent: {
    Icon: Info,
    bg: "bg-accent-soft",
    border: "border-accent",
    icon: "text-accent",
  },
  success: {
    Icon: CheckCircle2,
    bg: "bg-success-soft",
    border: "border-success-strong",
    icon: "text-success-strong",
  },
  warning: {
    Icon: TriangleAlert,
    bg: "bg-warning-bg",
    border: "border-warning-fg",
    icon: "text-warning-fg",
  },
  danger: {
    Icon: XCircle,
    bg: "bg-danger-soft",
    border: "border-danger-strong",
    icon: "text-danger-strong",
  },
} as const;

export function Alert({
  tone = "neutral",
  title,
  message,
  cta,
  onDismiss,
  className,
}: AlertProps) {
  const { Icon, bg, border, icon } = TONE_MAP[tone];
  const [exiting, setExiting] = React.useState(false);

  // Dismiss choreography: a short fade + 4px sink (120ms) before handing
  // control back to the owner. Reduced motion skips straight to dismissal.
  const handleDismiss = () => {
    if (!onDismiss || exiting) return;
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      onDismiss();
      return;
    }
    setExiting(true);
    // Slightly past the 120ms animation; fill-forwards holds the last frame.
    window.setTimeout(onDismiss, 150);
  };

  // Danger and warning are interruptive and take an assertive live region;
  // neutral, accent, and success are informational and announce politely.
  const role = tone === "danger" || tone === "warning" ? "alert" : "status";

  return (
    <div
      role={role}
      className={cn(
        // A full 1px tone-tinted border (not a side stripe) around the tone
        // tint background — the border carries the tone without the flagged
        // left-rule anti-pattern.
        "flex min-h-9 items-center gap-2 rounded-md border px-3 py-2 text-[13px]",
        bg,
        border,
        exiting &&
          "pointer-events-none animate-out fade-out-0 slide-out-to-bottom-1 fill-mode-forwards duration-[120ms] ease-out",
        className,
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0", icon)} strokeWidth={1.8} />
      <span className="min-w-0 flex-1 text-pretty leading-5">
        {title && (
          <span className="font-medium text-primary">{title}{" "}</span>
        )}
        <span className="text-secondary">{message}</span>
      </span>
      {cta && (
        <Button
          variant="ghost"
          size="xs"
          onClick={cta.onClick}
          className="shrink-0"
        >
          {cta.label}
        </Button>
      )}
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={handleDismiss}
          className="relative inline-grid h-6 w-6 shrink-0 place-items-center rounded-sm text-tertiary outline-none transition-colors duration-150 before:absolute before:-inset-2 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <X className="h-3 w-3" strokeWidth={1.8} />
        </button>
      )}
    </div>
  );
}
