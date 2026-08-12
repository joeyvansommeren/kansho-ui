"use client";

import * as React from "react";
import { Monitor, RefreshCw, Smartphone, Tablet } from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewportSize = "mobile" | "tablet" | "desktop";

export interface BrowserPreviewProps {
  /** Decorative URL shown in the address bar. */
  url?: string;
  /** Page title shown in the tab strip. */
  pageTitle?: string;
  /** Optional favicon emoji / letter. */
  favicon?: string;
  /** Slot for the preview content. When omitted, shows a placeholder. */
  children?: React.ReactNode;
  /** Controlled viewport width for demo purposes. */
  viewport?: ViewportSize;
  onViewportChange?: (v: ViewportSize) => void;
  /** Reload the host-owned preview. Decorative browser chrome is inert when omitted. */
  onReload?: () => void;
  /** Min height of the content area. */
  minContentHeight?: string;
  className?: string;
}

const VIEWPORT_WIDTHS: Record<ViewportSize, string> = {
  mobile: "375px",
  tablet: "768px",
  desktop: "100%",
};

const VIEWPORT_ICONS = {
  mobile: Smartphone,
  tablet: Tablet,
  desktop: Monitor,
} as const;

export function BrowserPreview({
  url = "http://localhost:3000",
  pageTitle = "Preview",
  favicon,
  children,
  viewport = "desktop",
  onViewportChange,
  onReload,
  minContentHeight = "320px",
  className,
}: BrowserPreviewProps) {
  const [internalViewport, setInternalViewport] = React.useState<ViewportSize>(viewport);
  const activeViewport = onViewportChange ? viewport : internalViewport;
  const viewportOrder: ViewportSize[] = ["mobile", "tablet", "desktop"];
  // Roving tabindex: arrow keys move selection, so DOM focus must follow the
  // newly-checked radio or the focus ring is left stranded on the old one.
  const buttonRefs = React.useRef<
    Partial<Record<ViewportSize, HTMLButtonElement | null>>
  >({});

  function handleViewport(v: ViewportSize) {
    if (onViewportChange) {
      onViewportChange(v);
    } else {
      setInternalViewport(v);
    }
  }

  function selectAndFocus(v: ViewportSize) {
    handleViewport(v);
    buttonRefs.current[v]?.focus();
  }

  function handleViewportKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const currentIndex = viewportOrder.indexOf(activeViewport);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const nextIndex = (currentIndex + 1) % viewportOrder.length;
      selectAndFocus(viewportOrder[nextIndex]);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      const nextIndex = (currentIndex - 1 + viewportOrder.length) % viewportOrder.length;
      selectAndFocus(viewportOrder[nextIndex]);
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      {/* chrome bar */}
      <div className="flex flex-col border-b border-border-soft bg-sidebar">
        {/* tab strip */}
        <div className="flex items-center gap-px px-2 pt-2">
          <div className="flex items-center gap-1.5 rounded-t-md border border-b-0 border-border-soft bg-surface px-3 py-1 text-[11px] text-primary">
            {favicon && <span>{favicon}</span>}
            <span className="max-w-[140px] truncate">{pageTitle}</span>
          </div>
        </div>

        {/* address + controls */}
        <div className="flex items-center gap-2 px-3 py-1.5">
          {/* nav dots */}
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-surface-muted" />
            <span className="h-2.5 w-2.5 rounded-full bg-surface-muted" />
          </div>

          {/* reload */}
          {onReload ? (
            <button
              type="button"
              onClick={onReload}
              aria-label="Reload"
              className="press-feedback inline-grid h-5 w-5 place-items-center rounded-sm text-tertiary outline-none hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <RefreshCw className="h-3 w-3" strokeWidth={2} />
            </button>
          ) : (
            <span aria-hidden className="inline-grid h-5 w-5 place-items-center text-tertiary">
              <RefreshCw className="h-3 w-3" strokeWidth={2} />
            </span>
          )}

          {/* url bar */}
          <div className="flex flex-1 items-center rounded-md border border-border-soft bg-surface px-2.5 py-1 font-mono text-[11px] text-secondary">
            <span className="truncate">{url}</span>
          </div>

          {/* viewport switcher */}
          <div
            role="radiogroup"
            aria-label="Preview viewport"
            onKeyDown={handleViewportKeyDown}
            className="flex items-center gap-px rounded-md border border-border-soft bg-surface p-0.5"
          >
            {viewportOrder.map((v) => {
              const Icon = VIEWPORT_ICONS[v];
              const isActive = activeViewport === v;
              return (
                <button
                  key={v}
                  ref={(node) => {
                    buttonRefs.current[v] = node;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  aria-label={`Switch to ${v} viewport`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => handleViewport(v)}
                  className={cn(
                    // press-feedback declares the colour transition set, so no
                    // separate transition-colors is needed.
                    "press-feedback inline-grid h-5 w-5 place-items-center rounded-sm text-tertiary outline-none hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50",
                    isActive && "bg-surface-hover text-primary",
                  )}
                >
                  <Icon className="h-3 w-3" strokeWidth={1.8} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* content area */}
      <div className="flex justify-center overflow-auto bg-canvas p-4">
        <div
          // Viewport morph is on-screen movement: ≤250ms with the strong
          // in-out curve (design.md §16), not an unnamed 300ms default.
          className="overflow-hidden rounded-lg border border-border-soft bg-surface transition-[width] duration-200 ease-in-out-strong motion-reduce:transition-none"
          style={{
            width: VIEWPORT_WIDTHS[activeViewport],
            minHeight: minContentHeight,
          }}
        >
          {children ?? (
            <div
              className="flex items-center justify-center"
              style={{ minHeight: minContentHeight }}
            >
              <span className="text-[12px] text-tertiary">Preview content</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
