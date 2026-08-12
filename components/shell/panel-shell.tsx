"use client";

import * as React from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PanelShellProps {
  /** The destination title — rendered as the panel's single h1. */
  title: string;
  /** Label for the back affordance. Rendered as the button's accessible name. */
  backLabel?: string;
  /** When set, a leading back button appears; omit it for a rootless panel. */
  onBack?: () => void;
  /** Trailing controls (Refresh, a primary CTA, …). Pinned to the right edge. */
  actions?: React.ReactNode;
  /** Quiet metadata beside the title, e.g. "as of 14:32 UTC" or a count. */
  meta?: React.ReactNode;
  /**
   * Max width of the centered content column. A number is treated as px; a
   * string is used verbatim; `null` disables the constraint (full bleed).
   */
  maxWidth?: number | string | null;
  className?: string;
  /** Forwarded to the outer scroll container so consumers can target the panel. */
  "data-testid"?: string;
  children: React.ReactNode;
}

/**
 * PanelShell — the scaffold every destination view (Activity, Analytics, Git,
 * Replay, …) sits inside, so they share one header rhythm instead of hand-rolling
 * a "back · title · refresh" row each. A sticky header band carries the back
 * affordance, the title, an optional meta slot, and an actions slot; the body
 * flows in a centered, max-width content column with consistent padding.
 *
 * The header and the content share the same width constraint, so the title lines
 * up with the content below it. The panel owns its own vertical scroll.
 */
export function PanelShell({
  title,
  backLabel = "Back",
  onBack,
  actions,
  meta,
  maxWidth = 960,
  className,
  "data-testid": testId,
  children,
}: PanelShellProps) {
  const widthStyle =
    maxWidth == null
      ? undefined
      : { maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth };

  return (
    <div
      data-testid={testId}
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-auto bg-canvas",
        className,
      )}
    >
      {/* Sticky header band. It spans the full panel width; its inner row is
          constrained to the same column as the content so title and body align. */}
      <header className="sticky top-0 z-10 border-b border-border-soft bg-canvas/95 backdrop-blur">
        <div
          className="mx-auto flex w-full items-center gap-3 px-6 py-3.5"
          style={widthStyle}
        >
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-0.5 rounded-md text-[12px] text-secondary outline-none transition-colors duration-150 hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
              {backLabel}
            </button>
          )}
          <h1 className="truncate text-[16px] font-semibold tracking-[-0.2px] text-primary">
            {title}
          </h1>
          {meta && (
            <div className="min-w-0 truncate text-[11px] tabular-nums text-tertiary">
              {meta}
            </div>
          )}
          {actions && (
            <div className="ml-auto flex shrink-0 items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      </header>

      {/* Content column — same width constraint, consistent padding. flex-1 lets
          short bodies (empty states) fill the panel and center within it. */}
      <div className="mx-auto flex w-full flex-1 flex-col px-6 py-5" style={widthStyle}>
        {children}
      </div>
    </div>
  );
}
