import { cn } from "@/lib/utils";

/**
 * Tone options for the agent indicator dot.
 * Maps to semantic kit colour tokens.
 */
export type AgentDotTone =
  | "blue"
  | "green"
  | "amber"
  | "red"
  | "neutral";

interface AgentDotProps {
  /** Colour tone — defaults to "blue" (accent). */
  tone?: AgentDotTone;
  /** Dot diameter — sm = 8px, md = 10px. */
  size?: "sm" | "md";
  className?: string;
}

const toneBg: Record<AgentDotTone, string> = {
  blue: "bg-accent",
  green: "bg-success-strong",
  amber: "bg-warning-fg",
  red: "bg-danger-strong",
  neutral: "bg-icon-muted",
};

const sizeDim: Record<"sm" | "md", string> = {
  sm: "h-2 w-2",
  md: "h-2.5 w-2.5",
};

/**
 * AgentDot — a small filled circle that sits before an agent/assistant name.
 * Canonical indicator for agent identity across the UI kit.
 */
export function AgentDot({
  tone = "blue",
  size = "sm",
  className,
}: AgentDotProps) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full",
        toneBg[tone],
        sizeDim[size],
        className,
      )}
    />
  );
}
