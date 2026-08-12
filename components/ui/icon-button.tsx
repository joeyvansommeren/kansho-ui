import * as React from "react";
import { cn } from "@/lib/utils";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  ref?: React.Ref<HTMLButtonElement>;
}

export function IconButton({ className, type = "button", children, ref, ...props }: IconButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        // before: extends the 28px visual to a 40x40 effective hit area; -z-10
        // keeps the pseudo below positioned siblings so it never steals clicks
        // from an adjacent control's visible pixels.
        "press-feedback relative inline-grid h-7 w-7 place-items-center rounded-full text-icon-muted outline-none before:absolute before:left-1/2 before:top-1/2 before:-z-10 before:h-10 before:w-10 before:-translate-x-1/2 before:-translate-y-1/2 before:content-[''] hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50 disabled:pointer-events-none disabled:text-icon-disabled [&_svg]:h-4 [&_svg]:w-4",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
