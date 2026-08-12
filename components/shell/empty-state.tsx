import * as React from "react";
import { type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  primary?: { label: string; onClick?: () => void; href?: string };
  secondary?: { label: string; onClick?: () => void; href?: string };
  density?: "page" | "panel" | "row";
  tone?: "neutral" | "success" | "warning" | "danger";
  /**
   * `standout` drops the state into a dark near-black hero panel (design.md
   * §18) — for empty states that should read as an invitation, not an absence.
   */
  variant?: "default" | "standout";
  illustration?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  primary,
  secondary,
  density = "panel",
  tone = "neutral",
  variant = "default",
  illustration,
  className,
}: EmptyStateProps) {
  const isStandout = variant === "standout";
  const padding =
    density === "page" ? "py-16" : density === "panel" ? "py-10" : "py-6";
  const accent =
    tone === "success"
      ? "text-success-strong"
      : tone === "warning"
        ? "text-warning-fg"
        : tone === "danger"
          ? "text-danger-strong"
          : "text-icon-muted";

  return (
    <div
      // A standout panel is always dark: `data-theme="dark"` flips the token
      // subtree so text, borders, and the primary CTA all read as inverted,
      // regardless of the surrounding page theme (design.md §5 / §18). The
      // shadow-elevated ring stands in for the border (never both — §21).
      {...(isStandout ? { "data-theme": "dark" } : {})}
      className={cn(
        "flex flex-col items-center justify-center text-center",
        padding,
        isStandout && "rounded-2xl bg-standout px-8 shadow-elevated",
        className,
      )}
    >
      {/* Occasional-view surface: a quiet staggered entrance (4px rise +
          fade per chunk, 40ms apart, ~320ms total). Reduced motion collapses
          it via the global animate-enter-up neutralisation. */}
      {illustration ? (
        illustration
      ) : Icon ? (
        <div
          className={cn(
            "mb-3 grid h-10 w-10 animate-enter-up place-items-center rounded-lg border border-border-soft bg-surface",
            accent,
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.6} />
        </div>
      ) : null}
      <h3 className="animate-enter-up text-balance text-[15px] font-semibold tracking-[-0.1px] text-primary [animation-delay:40ms]">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-[44ch] animate-enter-up text-pretty text-[13px] text-secondary [animation-delay:80ms]">
          {description}
        </p>
      )}
      {(primary || secondary) && (
        <div className="mt-4 flex animate-enter-up items-center gap-2 [animation-delay:120ms]">
          {primary &&
            (primary.href ? (
              <Button asChild size="md">
                <a href={primary.href}>{primary.label}</a>
              </Button>
            ) : (
              <Button type="button" size="md" onClick={primary.onClick}>
                {primary.label}
              </Button>
            ))}
          {secondary &&
            (secondary.href ? (
              <Button asChild variant="ghost" size="md">
                <a href={secondary.href}>{secondary.label}</a>
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={secondary.onClick}
              >
                {secondary.label}
              </Button>
            ))}
        </div>
      )}
    </div>
  );
}
