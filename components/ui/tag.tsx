import * as React from "react";
import { X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const tagVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
  {
    variants: {
      // Tint fills bind the alpha-encoded tokens; the tokens themselves run
      // stronger in dark, where low-alpha washes vanish on #111 cards.
      tone: {
        neutral: "bg-surface-muted text-secondary",
        accent: "bg-accent-soft text-accent-strong",
        success: "bg-success-soft text-success-strong",
        warning: "bg-warning-bg text-warning-fg",
        danger: "bg-danger-soft text-danger-fg",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export interface TagProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color">,
    VariantProps<typeof tagVariants> {
  onRemove?: () => void;
  ref?: React.Ref<HTMLSpanElement>;
}

export function Tag({ className, tone, onRemove, children, ref, ...props }: TagProps) {
  return (
    <span ref={ref} className={cn(tagVariants({ tone }), className)} {...props}>
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label="Remove"
          onClick={onRemove}
          className="relative -mr-1 inline-grid h-4 w-4 shrink-0 place-items-center rounded-full text-current/70 outline-none transition-colors duration-150 before:absolute before:-inset-1 before:content-[''] hover:bg-surface-hover hover:text-current focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <X className="h-2.5 w-2.5" strokeWidth={2.4} />
        </button>
      )}
    </span>
  );
}

export { tagVariants };
