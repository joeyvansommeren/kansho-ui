"use client";

import { BrailleLoader } from "./braille-loader";
import { cn } from "@/lib/utils";

export type SpinnerSize = "xs" | "sm" | "md";

/**
 * Font-size presets for the braille glyph, matched to the icon boxes the
 * migrated sites used (≈10 / 14 / 16 px). BrailleLoader is a single monospace
 * character, so its size is driven by font-size rather than h-/w- classes.
 */
const SIZE: Record<SpinnerSize, string> = {
  xs: "text-[11px]",
  sm: "text-[13px]",
  md: "text-[15px]",
};

export interface SpinnerProps {
  size?: SpinnerSize;
  /**
   * Accessible status text. When provided the spinner announces via
   * `role="status"` + `aria-live="polite"`; when omitted it is decorative
   * (`aria-hidden`) and the surrounding control conveys the loading state.
   * Only label one spinner per view — never inside a list of many.
   */
  label?: string;
  /**
   * Freeze the animation while kept mounted — used inside icon-swap stacks so
   * an inactive running layer doesn't run its interval.
   */
  paused?: boolean;
  className?: string;
}

/**
 * The kit-wide running/loading renderer: a thin wrapper over BrailleLoader
 * (the kit's signature spinner) so buttons, fields, and status rows all speak
 * one loading dialect instead of a scatter of `animate-spin` Loader2 icons.
 * Colour is inherited (`currentColor`) — pass a text-* class to tint it.
 */
export function Spinner({ size = "sm", label, paused = false, className }: SpinnerProps) {
  return (
    <BrailleLoader
      name="braille"
      paused={paused}
      className={cn("shrink-0", SIZE[size], className)}
      {...(label ? { "aria-label": label, live: true } : {})}
    />
  );
}
