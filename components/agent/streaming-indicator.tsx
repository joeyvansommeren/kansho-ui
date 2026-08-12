import * as React from "react";
import { Check } from "lucide-react";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import { cn } from "@/lib/utils";

export type StreamingState = "thinking" | "streaming" | "tool" | "done" | "stalled";

export interface StreamingIndicatorProps {
  state?: StreamingState;
  label?: string;
  tokensPerSec?: number;
  size?: "sm" | "md";
  variant?: "inline" | "pill" | "cursor";
  className?: string;
}

const STATE_LABEL: Record<StreamingState, string> = {
  thinking: "Thinking",
  streaming: "Generating",
  tool: "Running tool",
  done: "Done",
  // "Stalled" names the fault plainly; "Waiting" under-signalled a stuck stream.
  stalled: "Stalled",
};

const STATE_DOT: Record<StreamingState, string> = {
  thinking: "bg-tertiary",
  streaming: "bg-accent",
  tool: "bg-accent",
  done: "bg-success-strong",
  stalled: "bg-warning-fg",
};

export function StreamingIndicator({
  state = "streaming",
  label,
  tokensPerSec,
  size = "md",
  variant = "pill",
  className,
}: StreamingIndicatorProps) {
  if (variant === "cursor") {
    return (
      <span
        className={cn(
          "inline-block h-[1em] w-[2px] translate-y-[2px] bg-primary",
          state !== "done" && "animate-pulse",
          className,
        )}
        aria-hidden
      />
    );
  }

  const text = label ?? STATE_LABEL[state];
  const animated = state === "thinking" || state === "streaming" || state === "tool";

  if (variant === "inline") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 text-[12px] text-secondary",
          className,
        )}
      >
        {state === "done" ? (
          // A finished run gets a check — a paused loader frame reads as a
          // stuck spinner.
          <Check
            className="h-3 w-3 text-success-strong"
            strokeWidth={2.4}
            aria-label={text}
          />
        ) : (
          <BrailleLoader
            name="braille"
            paused={!animated}
            aria-label={text}
            className="text-[12px] text-tertiary"
          />
        )}
        <span className={cn(state === "done" && "text-success-strong")}>
          {text}
        </span>
        {typeof tokensPerSec === "number" && (
          <span className="text-[11px] tabular-nums text-tertiary">
            · {tokensPerSec.toFixed(0)} tok/s
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface text-secondary shadow-subtle",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-[12px]",
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          STATE_DOT[state],
          animated && "animate-pulse",
        )}
        aria-hidden
      />
      <span className="font-medium">{text}</span>
      {state === "done" ? (
        <Check
          className="h-3 w-3 text-success-strong"
          strokeWidth={2.4}
          aria-label={text}
        />
      ) : (
        <BrailleLoader
          name="braille"
          paused={!animated}
          aria-label={text}
          className="text-[12px] text-tertiary"
        />
      )}
      {typeof tokensPerSec === "number" && (
        <span className="ml-0.5 text-[11px] tabular-nums text-tertiary">
          {tokensPerSec.toFixed(0)} tok/s
        </span>
      )}
    </span>
  );
}
