import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  ref?: React.Ref<HTMLInputElement>;
};

export function Input({ className, type = "text", ref, ...props }: InputProps) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "h-8 w-full rounded-md border border-border-default bg-surface px-2.5 text-[13px] leading-[18px] text-primary placeholder:text-tertiary outline-none transition-[border-color,box-shadow] duration-150 hover:border-border-strong focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:border-border-soft disabled:bg-surface-muted disabled:text-disabled",
        className,
      )}
      {...props}
    />
  );
}
