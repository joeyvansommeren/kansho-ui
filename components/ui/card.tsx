"use client";

import { use } from "react";
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

type CardVariant = "surface" | "muted" | "outline";
type CardDensity = "default" | "compact";

const CardDensityContext = React.createContext<CardDensity>("default");

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  density?: CardDensity;
  asChild?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function Card({
  className,
  variant = "surface",
  density = "default",
  asChild = false,
  ref,
  ...props
}: CardProps) {
  const Comp = asChild ? Slot : "div";

  return (
    <CardDensityContext.Provider value={density}>
      <Comp
        ref={ref}
        className={cn(
          "overflow-hidden rounded-lg",
          // Surface is a resting card: the layered card shadow carries its own
          // 1px ring (§21), so it takes no separate border — that would double
          // the ring. Mirrors MetricCard/StatusCard's `surface`.
          variant === "surface" && "bg-surface shadow-card",
          variant === "muted" && "bg-surface-muted",
          // Outline is the flat, hairline sibling for card-on-card contexts — a
          // border in place of the shadow, matching MetricCard/StatusCard.
          variant === "outline" && "border border-border-soft",
          className,
        )}
        {...props}
      />
    </CardDensityContext.Provider>
  );
}

export function CardHeader({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) {
  const density = use(CardDensityContext);
  return (
    <div
      ref={ref}
      className={cn(
        density === "compact" ? "px-3 pt-3" : "px-4 pt-4",
        "[&+div[data-card-slot=content]]:pb-0 [&+div[data-card-slot=footer]]:pb-0",
        className,
      )}
      data-card-slot="header"
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { ref?: React.Ref<HTMLHeadingElement> }) {
  return (
    <h3
      ref={ref}
      className={cn(
        "text-balance text-[16px] font-semibold leading-5 tracking-[-0.1px] text-primary",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement> & { ref?: React.Ref<HTMLParagraphElement> }) {
  return (
    <p
      ref={ref}
      className={cn("mt-1 text-pretty text-[13px] leading-[19px] text-secondary", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) {
  const density = use(CardDensityContext);
  return (
    <div
      ref={ref}
      className={cn(
        density === "compact" ? "px-3 py-3" : "px-4 py-4",
        className,
      )}
      data-card-slot="content"
      {...props}
    />
  );
}

export function CardFooter({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) {
  const density = use(CardDensityContext);
  return (
    <div
      ref={ref}
      className={cn(
        density === "compact" ? "flex items-center gap-2 px-3 pb-3" : "flex items-center gap-2 px-4 pb-4",
        className,
      )}
      data-card-slot="footer"
      {...props}
    />
  );
}
