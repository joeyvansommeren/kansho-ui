import * as React from "react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";

export interface ThinkingIndicatorProps {
  /** Label announced to screen readers; the dots are `aria-hidden`. */
  label?: string;
  /** Dot tone — matches the agent identity dot in the message header. */
  tone?: "blue" | "neutral";
  className?: string;
}

/**
 * Chat-position thinking indicator — three gently pulsing dots that sit where
 * the assistant's message will appear, signalling the agent is working but has
 * not yet produced its first token.
 *
 * Motion: each dot pulses opacity (0.25 → 1) on a 1.4s ease-in-out loop with
 * a 160ms stagger between dots — quiet, deliberate, no bounce (this is B2B
 * security software, not a learning app). The animation is CSS-only; reduced
 * motion freezes the dots at full opacity via the global neutralisation rule
 * for `[class*="thinking-dot"]`.
 *
 * Place this component directly in the message thread (not as a status badge).
 * Remove it when the first `message.delta` arrives.
 */
export function ThinkingIndicator({
  label = "Agent is thinking",
  tone = "blue",
  className,
}: ThinkingIndicatorProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "flex items-center gap-2 py-2",
        className,
      )}
    >
      <AgentDot tone={tone} size="sm" />
      <div className="flex items-center gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="thinking-dot inline-block h-[5px] w-[5px] rounded-full bg-tertiary"
            style={{ animationDelay: `${i * 160}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
