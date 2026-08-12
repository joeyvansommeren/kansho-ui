"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps
  extends React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  status?: "default" | "error";
  ref?: React.Ref<React.ComponentRef<typeof CheckboxPrimitive.Root>>;
}

export function Checkbox({ className, status = "default", ref, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        "peer group relative inline-grid h-4 w-4 shrink-0 place-items-center rounded-sm border border-border-default bg-surface text-icon-muted outline-none transition-[background-color,border-color,color] duration-150 before:absolute before:left-1/2 before:top-1/2 before:h-6 before:w-6 before:-translate-x-1/2 before:-translate-y-1/2 before:content-[''] hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:border-border-soft disabled:bg-surface-muted disabled:text-icon-disabled data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-inverse data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-inverse",
        status === "error" &&
          "border-danger-strong/70 focus-visible:ring-danger-strong/20 data-[state=checked]:border-danger-strong data-[state=checked]:bg-danger-strong",
        className,
      )}
      {...props}
    >
      {/* Entrance mirrors the icon-swap pattern (scale 0.25 -> 1, 4px blur,
          200ms ease-swap); unchecking unmounts instantly, which is fine —
          exits stay quicker than enters. */}
      <CheckboxPrimitive.Indicator className="flex items-center justify-center animate-in fade-in-0 zoom-in-25 blur-in-4 duration-200 ease-swap motion-reduce:animate-none">
        <Check
          className="h-3 w-3 group-data-[state=indeterminate]:hidden"
          strokeWidth={3}
        />
        <Minus
          className="hidden h-3 w-3 group-data-[state=indeterminate]:block"
          strokeWidth={3}
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export interface CheckboxFieldProps
  extends Omit<CheckboxProps, "children" | "aria-label"> {
  label: string;
  description?: string;
  message?: string;
  className?: string;
}

export function CheckboxField({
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
}: CheckboxFieldProps) {
  const generatedId = React.useId();
  const checkboxId = id ?? generatedId;
  const descriptionId = description ? `${checkboxId}-description` : undefined;
  const messageId = message ? `${checkboxId}-message` : undefined;
  const describedBy = [ariaDescribedBy, descriptionId, messageId]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <Checkbox
        id={checkboxId}
        status={status}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={ariaInvalid ?? (status === "error" || undefined)}
        className="mt-0.5"
        {...props}
      />
      <div className="min-w-0 flex-1">
        <label
          htmlFor={checkboxId}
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

export interface CheckboxRowProps extends CheckboxFieldProps {
  trailing?: React.ReactNode;
}

export function CheckboxRow({
  trailing,
  className,
  ...props
}: CheckboxRowProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-md border border-border-soft bg-surface px-3 py-2.5 transition-colors duration-150 hover:bg-surface-hover",
        props.disabled && "bg-surface-muted/60 hover:bg-surface-muted/60",
        props.status === "error" && "border-danger-strong/40",
        className,
      )}
    >
      <CheckboxField {...props} />
      {trailing && (
        <div className="shrink-0 pt-0.5 text-[12px] text-tertiary">
          {trailing}
        </div>
      )}
    </div>
  );
}
