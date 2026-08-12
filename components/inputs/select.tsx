"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { type FieldStatus, fieldRing } from "./field";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  status?: FieldStatus;
  size?: "sm" | "md";
  /** Threaded down by Field so the label and status message connect to the trigger. */
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  className?: string;
  disabled?: boolean;
}

export function Select({
  value,
  onValueChange,
  options,
  placeholder = "Select…",
  status = "default",
  size = "md",
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  className,
  disabled,
}: SelectProps) {
  const effectiveStatus = disabled ? "disabled" : status;

  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={describedBy}
        aria-invalid={ariaInvalid ?? (status === "error" || undefined)}
        className={cn(
          "group flex w-full items-center justify-between gap-1.5 rounded-md border bg-surface px-2 text-left transition-[border-color,box-shadow] duration-150 focus-visible:ring-2 outline-none",
          fieldRing(effectiveStatus),
          // Open state: the trigger reads as active even though focus has moved
          // into the popover. Mirrors the focus ring so the field stays "lit".
          "data-[state=open]:border-accent data-[state=open]:ring-2 data-[state=open]:ring-accent/50",
          size === "sm" ? "h-7 text-[12px]" : "h-8 text-[13px]",
          disabled && "cursor-not-allowed bg-surface-muted text-disabled [&_[data-slot=value]]:text-disabled",
          "data-[placeholder]:[&_[data-slot=value]]:text-tertiary",
          className,
        )}
      >
        <span data-slot="value" className="min-w-0 flex-1 truncate text-primary">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            className="h-3.5 w-3.5 text-tertiary transition-transform duration-150 group-data-[state=open]:rotate-180"
            strokeWidth={1.8}
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className={cn(
            "z-50 max-h-[280px] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md bg-surface p-1 shadow-elevated outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            // Origin-aware enter: the panel grows from its trigger (§16);
            // exits run faster than enters.
            "origin-(--radix-select-content-transform-origin) ease-out-quint duration-[180ms] data-[state=closed]:duration-[120ms]",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 motion-reduce:animate-none!",
          )}
        >
          <SelectPrimitive.Viewport className="max-h-[260px] overflow-y-auto">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  "relative flex w-full cursor-default select-none items-start gap-2 rounded-sm px-2 py-1.5 text-left outline-none transition-colors",
                  // Selection is semantic here, so the checked row carries the
                  // accent-soft tint; keyboard/pointer highlight stays neutral.
                  "data-[highlighted]:bg-surface-hover data-[state=checked]:bg-accent-soft",
                  "data-[disabled]:cursor-not-allowed data-[disabled]:text-disabled",
                )}
              >
                <span className="grid h-4 w-4 shrink-0 place-items-center">
                  <SelectPrimitive.ItemIndicator>
                    <Check className="h-3 w-3 text-accent" strokeWidth={2} />
                  </SelectPrimitive.ItemIndicator>
                </span>
                <span className="min-w-0 flex-1">
                  <SelectPrimitive.ItemText asChild>
                    <span className="block truncate text-[13px] font-medium text-primary">
                      {option.label}
                    </span>
                  </SelectPrimitive.ItemText>
                  {option.description && (
                    <span className="block truncate text-[11px] text-tertiary">
                      {option.description}
                    </span>
                  )}
                </span>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
