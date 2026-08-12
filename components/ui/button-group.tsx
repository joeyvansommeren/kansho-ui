import * as React from "react";
import { Spinner } from "@/components/loaders/spinner";
import { cn } from "@/lib/utils";

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md";
}

export function ButtonGroup({
  className,
  size = "md",
  ...props
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      className={cn(
        "inline-flex overflow-hidden rounded-md border border-border-default bg-surface shadow-[0_1px_0_rgba(0,0,0,0.02)]",
        size === "sm" && "rounded-sm",
        className,
      )}
      {...props}
    />
  );
}

export interface ButtonGroupItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  loading?: boolean;
  iconOnly?: boolean;
  size?: "sm" | "md";
  variant?: "default" | "destructive";
  ref?: React.Ref<HTMLButtonElement>;
}

export function ButtonGroupItem({
  active = false,
  loading = false,
  iconOnly = false,
  size = "md",
  variant = "default",
  className,
  children,
  disabled,
  ref,
  ...props
}: ButtonGroupItemProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={active || undefined}
      disabled={disabled || loading}
      className={cn(
        "press-feedback relative inline-flex items-center justify-center gap-1.5 border-r border-border-soft text-[13px] font-medium leading-4 text-secondary outline-none last:border-r-0 hover:bg-surface-hover hover:text-primary focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-accent/50 disabled:pointer-events-none disabled:text-disabled",
        size === "sm" ? "h-7 px-2 text-[12px]" : "h-8 px-2.5",
        iconOnly && (size === "sm" ? "w-7 px-0" : "w-8 px-0"),
        variant === "destructive" &&
          "text-danger-strong hover:bg-danger-soft hover:text-danger-strong focus-visible:ring-danger-strong/20",
        active &&
          (variant === "destructive"
            ? "bg-danger-soft text-danger-strong"
            : "bg-surface-muted text-primary"),
        loading && "text-disabled",
        className,
      )}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}
