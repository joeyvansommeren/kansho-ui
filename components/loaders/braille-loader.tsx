"use client";

import * as React from "react";
import {
  type BrailleSpinnerName,
  type Spinner,
  spinners,
} from "./braille-spinners";

type SpanProps = Omit<React.ComponentPropsWithoutRef<"span">, "children">;

export interface BrailleLoaderProps extends SpanProps {
  name?: BrailleSpinnerName;
  spinner?: Spinner;
  interval?: number;
  paused?: boolean;
  /** Pin a deterministic frame (for SSR snapshots/screenshots). */
  frame?: number;
  /** Honor reduced-motion preference by freezing animation. */
  respectReducedMotion?: boolean;
  /** Announce status changes via aria-live. Only enable for a single loader
   *  instance per view — never inside lists where multiple may announce. */
  live?: boolean;
  "aria-label"?: string;
}

/** Number of raised dots in a braille frame (codepoints U+2800–U+28FF). */
function frameDotCount(frame: string): number {
  let count = 0;
  for (const char of frame) {
    let bits = (char.codePointAt(0) ?? 0x2800) - 0x2800;
    while (bits > 0) {
      count += bits & 1;
      bits >>= 1;
    }
  }
  return count;
}

const BASE_STYLE: React.CSSProperties = {
  fontFamily:
    'ui-monospace, "JetBrains Mono", "SF Mono", Menlo, Monaco, "Cascadia Mono", monospace',
  fontVariantLigatures: "none",
  whiteSpace: "pre",
  display: "inline-block",
  lineHeight: 1,
};

export function BrailleLoader({
  name = "braille",
  spinner: customSpinner,
  interval: intervalOverride,
  paused = false,
  frame,
  respectReducedMotion = true,
  live = false,
  style,
  "aria-label": ariaLabel,
  ...rest
}: BrailleLoaderProps) {
  const spinner = customSpinner ?? spinners[name];
  const frames = spinner.frames;
  const interval = intervalOverride ?? spinner.interval;

  const [tick, setTick] = React.useState(0);
  const prefersReducedMotion = React.useSyncExternalStore(
    React.useCallback((cb: () => void) => {
      if (typeof window === "undefined") return () => {};
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", cb);
      return () => media.removeEventListener("change", cb);
    }, []),
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const shouldAnimate =
    !paused && frames.length > 1 && !(respectReducedMotion && prefersReducedMotion);

  React.useEffect(() => {
    if (!shouldAnimate) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, interval);
    return () => window.clearInterval(id);
  }, [interval, shouldAnimate]);

  // Frame to freeze on under reduced motion. Frame 0 is an *empty* grid for
  // sweep-style spinners (scan, cascade, breathe), which would leave no
  // visible indicator — so freeze on the densest frame instead. Ties keep
  // the earliest frame, so the default "braille" spinner still shows frame 0.
  const frozenIndex = React.useMemo(() => {
    let densest = 0;
    let mostDots = -1;
    for (let i = 0; i < frames.length; i++) {
      const dots = frameDotCount(frames[i]);
      if (dots > mostDots) {
        mostDots = dots;
        densest = i;
      }
    }
    return densest;
  }, [frames]);

  const frameIndex =
    frames.length === 0
      ? 0
      : frame !== undefined
        ? Math.abs(frame) % frames.length
        : respectReducedMotion && prefersReducedMotion
          ? frozenIndex
          : tick % frames.length;

  const mergedStyle = React.useMemo<React.CSSProperties>(
    () => ({ ...BASE_STYLE, ...style }),
    [style],
  );

  const accessibilityProps = ariaLabel
    ? live
      ? {
          role: "status" as const,
          "aria-live": "polite" as const,
          "aria-label": ariaLabel,
        }
      : {
          role: "img" as const,
          "aria-label": ariaLabel,
        }
    : { "aria-hidden": true as const };

  return (
    <span style={mergedStyle} {...accessibilityProps} {...rest}>
      {frames[frameIndex]}
    </span>
  );
}

export type { BrailleSpinnerName, Spinner } from "./braille-spinners";
export { spinners, brailleSpinnerNames } from "./braille-spinners";
