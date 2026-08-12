"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  status?: "default" | "error";
  ref?: React.Ref<HTMLInputElement>;
}

/**
 * Native radio styled to mirror the {@link Checkbox} atom: a circular control
 * that fills with the primary colour and shows an inverse centre dot when
 * selected. Native (rather than Radix) so a set of rows sharing a `name` gets
 * arrow-key navigation and single-selection for free.
 */
export function Radio({ className, status = "default", ref, ...props }: RadioProps) {
  return (
    // className lands on the wrapper (not the input) so any layout nudge —
    // e.g. RadioField's `mt-0.5` — moves the ring AND the centre dot together.
    // Routing it onto the input alone shifted the ring while the sibling dot
    // stayed put, misaligning the dot in fields and grouped rows.
    <span
      className={cn(
        "relative inline-grid h-4 w-4 shrink-0 place-items-center",
        className,
      )}
    >
      <input
        ref={ref}
        type="radio"
        className={cn(
          "peer h-4 w-4 appearance-none rounded-full border border-border-default bg-surface outline-none transition-[background-color,border-color,color] duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:border-border-soft disabled:bg-surface-muted checked:border-primary checked:bg-primary",
          status === "error" &&
            "border-danger-strong/70 focus-visible:ring-danger-strong/20 checked:border-danger-strong checked:bg-danger-strong",
        )}
        {...props}
      />
      {/* inset-0 + m-auto centres the dot on the wrapper regardless of grid
          static-position quirks; scale animates in place (origin centre). */}
      <span className="pointer-events-none absolute inset-0 m-auto h-1.5 w-1.5 scale-50 rounded-full bg-inverse opacity-0 transition-[opacity,scale] duration-150 ease-out peer-checked:scale-100 peer-checked:opacity-100 peer-disabled:bg-icon-disabled" />
    </span>
  );
}

export interface RadioFieldProps
  extends Omit<RadioProps, "children" | "aria-label"> {
  label: string;
  description?: string;
  message?: string;
  className?: string;
}

export function RadioField({
  label,
  description,
  message,
  className,
  id,
  status = "default",
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: RadioFieldProps) {
  const generatedId = React.useId();
  const radioId = id ?? generatedId;
  const descriptionId = description ? `${radioId}-description` : undefined;
  const messageId = message ? `${radioId}-message` : undefined;
  const describedBy = [ariaDescribedBy, descriptionId, messageId]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <Radio
        id={radioId}
        status={status}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={ariaInvalid ?? (status === "error" || undefined)}
        className="mt-0.5"
        {...props}
      />
      <div className="min-w-0 flex-1">
        <label
          htmlFor={radioId}
          className={cn(
            "block text-[13px] font-medium leading-5 text-primary",
            disabled && "text-disabled",
          )}
        >
          {label}
        </label>
        {description && (
          <p
            id={descriptionId}
            className={cn(
              "mt-0.5 text-pretty text-[12px] leading-[17px] text-tertiary",
              disabled && "text-disabled",
            )}
          >
            {description}
          </p>
        )}
        {message && (
          <p
            id={messageId}
            className={cn(
              "mt-1 text-[12px] leading-4",
              status === "error" ? "text-danger-strong" : "text-tertiary",
            )}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export interface RadioRowProps extends RadioFieldProps {
  trailing?: React.ReactNode;
}

export function RadioRow({ trailing, className, ...props }: RadioRowProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-md border border-border-soft bg-surface px-3 py-2.5 transition-colors duration-150 hover:bg-surface-hover",
        props.disabled && "bg-surface-muted/60 hover:bg-surface-muted/60",
        props.status === "error" && "border-danger-strong/40",
        className,
      )}
    >
      <RadioField {...props} />
      {trailing && (
        <div className="shrink-0 pt-0.5 text-[12px] text-tertiary">
          {trailing}
        </div>
      )}
    </div>
  );
}
