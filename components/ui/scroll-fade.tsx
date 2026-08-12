"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ScrollFadeProps {
  /**
   * Accessible name for the scroll region. Required because the scroller
   * becomes keyboard-focusable (`tabIndex={0}`, `role="region"`) whenever its
   * content overflows, so a keyboard or screen-reader user can reach and scroll
   * it; a region needs a name. When nothing overflows there is nothing to
   * scroll, so the region is not exposed and takes no tab stop.
   */
  label: string;
  /** Classes for the outer (relative) wrapper. */
  className?: string;
  /** Classes for the inner horizontal scroll container. */
  contentClassName?: string;
  /** Colour the fade blends into — must match the scroller's background. */
  fadeToClassName?: string;
  children: React.ReactNode;
}

/**
 * Horizontal scroll container with edge fades. When content overflows, a
 * gradient appears on the clipped side so a hard-cut card or tab reads as
 * "more to scroll" instead of a layout bug.
 */
export function ScrollFade({
  label,
  className,
  contentClassName,
  fadeToClassName = "from-canvas",
  children,
}: ScrollFadeProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [edges, setEdges] = React.useState({ left: false, right: false });
  // Whether the content is wider than the viewport at all. Drives whether the
  // region is keyboard-reachable — no overflow means nothing to scroll, so no
  // tab stop and no exposed region.
  const [overflows, setOverflows] = React.useState(false);

  const update = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setOverflows(el.scrollWidth - el.clientWidth > 4);
    setEdges({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  React.useEffect(() => {
    update();
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update]);

  return (
    <div className={cn("relative", className)}>
      <div
        ref={scrollRef}
        onScroll={update}
        // Focusable region only while it overflows, so the horizontal content is
        // reachable and scrollable by keyboard, with the kit's accent
        // focus-visible ring. A non-overflowing scroller is not a landmark and
        // takes no tab stop.
        role={overflows ? "region" : undefined}
        aria-label={overflows ? label : undefined}
        tabIndex={overflows ? 0 : undefined}
        className={cn(
          "h-full overflow-x-auto rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
          contentClassName,
        )}
      >
        {children}
      </div>
      {/* Both fades stay mounted so they ease in/out with scroll position
          instead of popping. Colour comes from a theme-aware token class
          (default `from-canvas`), so the edge reads in both themes. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-10 rounded-l-[inherit] bg-gradient-to-r to-transparent transition-opacity duration-150",
          fadeToClassName,
          edges.left ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-[inherit] bg-gradient-to-l to-transparent transition-opacity duration-150",
          fadeToClassName,
          edges.right ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
