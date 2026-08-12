import * as React from "react";
import { cn } from "@/lib/utils";

type SkeletonShape = "rect" | "text" | "circle" | "line";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  shape?: SkeletonShape;
  width?: number | string;
  height?: number | string;
  ref?: React.Ref<HTMLDivElement>;
}

export function Skeleton({
  className,
  shape = "rect",
  width,
  height,
  style,
  ref,
  ...props
}: SkeletonProps) {
  const radius =
    shape === "circle"
      ? "rounded-full"
      : shape === "text" || shape === "line"
        ? "rounded-sm"
        : "rounded-md";

  const defaultHeight =
    shape === "text" ? "0.75rem" : shape === "line" ? "0.5rem" : undefined;

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "animate-skeleton-pulse bg-surface-muted",
        radius,
        shape === "text" && "h-3 w-full",
        shape === "line" && "h-2 w-full",
        className,
      )}
      style={{
        width,
        height: height ?? defaultHeight,
        ...style,
      }}
      {...props}
    />
  );
}

export function SkeletonText({
  lines = 3,
  lastWidth = "60%",
  className,
}: {
  lines?: number;
  lastWidth?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)} aria-hidden>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          shape="text"
          width={index === lines - 1 ? lastWidth : undefined}
        />
      ))}
    </div>
  );
}
