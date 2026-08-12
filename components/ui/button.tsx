import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Spinner } from "@/components/loaders/spinner";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "press-feedback inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-medium leading-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-inverse hover:bg-primary-hover disabled:bg-surface-muted disabled:text-disabled",
        secondary:
          "border border-border-soft bg-surface text-primary hover:bg-surface-hover disabled:border-border-soft disabled:bg-surface-muted disabled:text-disabled",
        ghost:
          "bg-transparent text-secondary hover:bg-surface-hover disabled:bg-transparent disabled:text-disabled",
        destructive:
          "bg-danger-strong text-inverse hover:bg-danger-strong/90 focus-visible:ring-danger-strong/20 disabled:bg-surface-muted disabled:text-disabled",
      },
      size: {
        xs: "h-6 rounded-sm px-2 text-[11px]",
        sm: "h-7 rounded-sm px-2.5 text-xs",
        md: "h-8 rounded-md px-3 text-sm",
        lg: "h-10 rounded-md px-4 text-sm",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ref,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const isDisabled = disabled || loading;

  return (
    <Comp
      ref={ref}
      type={Comp === "button" ? (props.type ?? "button") : props.type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </Comp>
  );
}

export { buttonVariants };
