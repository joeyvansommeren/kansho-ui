"use client";

import { use } from "react";
import * as React from "react";
import { cn } from "@/lib/utils";

type GroupContextValue = {
  name: string;
  value: string | undefined;
  setValue: (next: string) => void;
  disabled?: boolean;
  invalid?: boolean;
};

const GroupContext = React.createContext<GroupContextValue | null>(null);

export interface ChoiceCardGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  name: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function ChoiceCardGroup({
  name,
  value,
  defaultValue,
  onValueChange,
  disabled,
  invalid,
  className,
  children,
  ref,
  ...props
}: ChoiceCardGroupProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value ?? internal;

  const setValue = React.useCallback(
    (next: string) => {
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
    },
    [onValueChange, value],
  );

  // Memoized so cards only re-render when the group state actually changes,
  // not because every parent render minted a fresh context object.
  const groupValue = React.useMemo(
    () => ({ name, value: current, setValue, disabled, invalid }),
    [name, current, setValue, disabled, invalid],
  );

  return (
    <GroupContext.Provider value={groupValue}>
      <div
        ref={ref}
        role="radiogroup"
        aria-invalid={invalid || undefined}
        className={cn("flex flex-col gap-2", className)}
        {...props}
      >
        {children}
      </div>
    </GroupContext.Provider>
  );
}

export interface ChoiceCardProps
  extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, "title"> {
  value: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  compact?: boolean;
  ref?: React.Ref<HTMLLabelElement>;
}

export function ChoiceCard({
  value,
  title,
  description,
  disabled: disabledProp,
  compact = false,
  className,
  ref,
  ...props
}: ChoiceCardProps) {
  const group = use(GroupContext);
  if (!group) {
    throw new Error("ChoiceCard must be used inside a ChoiceCardGroup");
  }
  const disabled = disabledProp || group.disabled;
  const checked = group.value === value;
  const invalid = group.invalid && !disabled;

  return (
    <label
      ref={ref}
      className={cn(
        "relative flex cursor-pointer items-start gap-3 rounded-lg border bg-surface transition-[background-color,border-color,box-shadow] duration-150",
        // The radio is sr-only, so drive the card's focus ring off its focus.
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/50 has-[:focus-visible]:ring-offset-0",
        compact ? "p-3" : "p-4",
        checked
          ? "border-primary bg-surface-hover/40 shadow-[0_0_0_1px_var(--color-primary)]"
          : "border-border-soft hover:border-border-default hover:bg-surface-hover",
        invalid && "border-danger-strong shadow-[0_0_0_1px_var(--color-danger-strong)]",
        // Composite surface (state-dependent fill) — uses the one sanctioned
        // disabled opacity value; see the note in toggle.tsx.
        disabled && "pointer-events-none cursor-not-allowed opacity-50",
        className,
      )}
      {...props}
    >
      <input
        type="radio"
        className="sr-only"
        name={group.name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => group.setValue(value)}
      />
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "font-medium text-primary",
            compact ? "text-[13px] leading-[18px]" : "text-[14px] leading-[20px]",
          )}
        >
          {title}
        </div>
        {description && (
          <div
            className={cn(
              "mt-1 text-secondary",
              "text-pretty",
              compact ? "text-[12px] leading-[16px]" : "text-[13px] leading-[18px]",
            )}
          >
            {description}
          </div>
        )}
      </div>
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border transition-[background-color,border-color] duration-150",
          checked
            ? "border-primary bg-primary"
            : "border-border-default bg-surface",
          invalid && !checked && "border-danger-strong",
        )}
      >
        {/* Dot stays mounted so selection animates in both directions. */}
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full bg-inverse transition-[opacity,scale] duration-150 ease-out",
            checked ? "scale-100 opacity-100" : "scale-50 opacity-0",
          )}
        />
      </span>
    </label>
  );
}
