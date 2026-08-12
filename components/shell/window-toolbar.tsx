import * as React from "react";
import { cn } from "@/lib/utils";

export interface WindowToolbarProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Reserve 76px of left padding for the macOS traffic lights. Enable this
   * only when the app runs in a frameless native window (e.g. Tauri); leave it
   * off in the browser, where there are no window controls to clear.
   */
  trafficLightInset?: boolean;
  /** Left-aligned slot — typically icon buttons (rail toggle, search). */
  leading?: React.ReactNode;
  /**
   * Centred slot — typically the window/session title. Centred on the bar
   * itself, not between the leading and trailing slots, so the title stays put
   * regardless of how wide either side grows.
   */
  center?: React.ReactNode;
  /** Right-aligned slot — typically icon buttons (overflow menu, inspector toggle). */
  trailing?: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * WindowToolbar — the 40px IDE chrome bar at the top of the window. Pure layout:
 * a leading slot, a centred slot, and a trailing slot, with a 1px bottom border.
 * It holds no business logic; consumers pass in whatever controls they need.
 */
export function WindowToolbar({
  trafficLightInset = false,
  leading,
  center,
  trailing,
  className,
  ref,
  ...props
}: WindowToolbarProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "relative flex h-10 items-center gap-1 border-b border-border-soft bg-canvas pr-2",
        trafficLightInset ? "pl-[76px]" : "pl-2",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-1">{leading}</div>
      {center != null && (
        // Overlaid so the centred slot stays centred on the bar, not between the
        // side slots. pointer-events-none lets clicks fall through to the slots
        // below; the inner wrapper re-enables them for the title itself.
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-2">
          <div className="pointer-events-auto flex min-w-0 items-center gap-2">
            {center}
          </div>
        </div>
      )}
      <div className="ml-auto flex min-w-0 items-center gap-1">{trailing}</div>
    </div>
  );
}
