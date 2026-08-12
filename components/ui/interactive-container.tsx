import * as React from "react";
import { cn } from "@/lib/utils";

type InteractiveProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
};

export function InteractiveContainer({
  children,
  className,
  style,
  onClick,
  pressed,
  expanded,
  controls,
}: InteractiveProps) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={typeof pressed === "boolean" ? pressed : undefined}
        aria-expanded={typeof expanded === "boolean" ? expanded : undefined}
        aria-controls={controls}
        className={cn(
          // Surfaces give colour-only feedback (design.md §21) — the wrapper
          // supplies the transition; consumers supply the hover colours.
          "cursor-pointer outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent/50",
          className,
        )}
        style={style}
      >
        {children}
      </button>
    );
  }

  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
