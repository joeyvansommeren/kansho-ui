import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center font-medium leading-none",
  {
    variants: {
      variant: {
        dot: "h-1.5 w-1.5 rounded-full",
        numeric:
          "h-4 min-w-4 rounded-full px-1 text-[10px] tracking-tight tabular-nums",
        // §12 chip geometry: pill, 11px/500, 8px horizontal padding.
        pill: "h-5 rounded-full px-2 text-[11px]",
      },
      tone: {
        neutral: "",
        accent: "",
        success: "",
        warning: "",
        danger: "",
        info: "",
      },
      emphasis: {
        soft: "",
        solid: "",
      },
    },
    compoundVariants: [
      { tone: "neutral", emphasis: "soft", className: "bg-surface-muted text-secondary" },
      { tone: "neutral", emphasis: "solid", className: "bg-secondary text-inverse" },
      { tone: "accent", emphasis: "soft", className: "bg-accent-soft text-accent-strong" },
      { tone: "accent", emphasis: "solid", className: "bg-accent text-inverse" },
      { tone: "success", emphasis: "soft", className: "bg-success-soft text-success-strong" },
      { tone: "success", emphasis: "solid", className: "bg-success-strong text-inverse" },
      { tone: "warning", emphasis: "soft", className: "bg-warning-bg text-warning-fg" },
      { tone: "warning", emphasis: "solid", className: "bg-warning-fg text-inverse" },
      { tone: "danger", emphasis: "soft", className: "bg-danger-soft text-danger-fg" },
      { tone: "danger", emphasis: "solid", className: "bg-danger-strong text-inverse" },
      { tone: "info", emphasis: "soft", className: "bg-badge-soft text-badge" },
      { tone: "info", emphasis: "solid", className: "bg-badge text-inverse" },
      { variant: "dot", tone: "accent", className: "bg-accent" },
      { variant: "dot", tone: "success", className: "bg-success-strong" },
      { variant: "dot", tone: "warning", className: "bg-warning-fg" },
      { variant: "dot", tone: "danger", className: "bg-danger-strong" },
      { variant: "dot", tone: "info", className: "bg-badge" },
    ],
    defaultVariants: { variant: "pill", tone: "neutral", emphasis: "soft" },
  },
);

export interface BadgeProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color">,
    VariantProps<typeof badgeVariants> {
  ref?: React.Ref<HTMLSpanElement>;
}

export function Badge({ className, variant, tone, emphasis, ref, ...props }: BadgeProps) {
  return (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant, tone, emphasis }), className)}
      {...props}
    />
  );
}

export { badgeVariants };
