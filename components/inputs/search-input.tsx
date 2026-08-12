"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { Spinner } from "@/components/loaders/spinner";
import { cn } from "@/lib/utils";
import { Kbd } from "@/components/ui/kbd";
import { type FieldStatus, fieldRing } from "./field";

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  loading?: boolean;
  size?: "sm" | "md";
  onClear?: () => void;
  shortcutHint?: string;
  status?: FieldStatus;
  ref?: React.Ref<HTMLInputElement>;
}

export function SearchInput({
  loading = false,
  size = "md",
  onClear,
  shortcutHint,
  status = "default",
  disabled,
  className,
  value,
  defaultValue,
  onChange,
  type = "text",
  ref,
  ...props
}: SearchInputProps) {
  const [internal, setInternal] = React.useState(() => defaultValue?.toString() ?? "");
  const current = value !== undefined ? String(value) : internal;
  const effectiveStatus = disabled ? "disabled" : status;
  const showClear = current.length > 0 && !disabled;

  return (
    <div
      className={cn(
        "group flex items-center gap-1.5 rounded-md border bg-surface px-2 transition-[border-color,box-shadow] duration-150 focus-within:ring-2",
        fieldRing(effectiveStatus),
        size === "sm" ? "h-7 text-[12px]" : "h-8 text-[13px]",
        className,
      )}
    >
      <Search className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
      <input
        ref={ref}
        type={type}
        disabled={disabled}
        aria-invalid={status === "error" || undefined}
        value={value as string | number | readonly string[] | undefined}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={(e) => {
          if (value === undefined) setInternal(e.target.value);
          onChange?.(e);
        }}
        className="min-w-0 flex-1 bg-transparent leading-5 text-primary placeholder:text-tertiary outline-none disabled:cursor-not-allowed disabled:text-disabled"
        {...props}
      />
      {loading && <Spinner size="sm" label="Loading results" className="text-tertiary" />}
      {showClear && !loading && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            if (value === undefined) setInternal("");
            onClear?.();
          }}
          // Appears once the field has content: opacity + scale from 0.9
          // (never scale(0)), 150ms — gated behind motion-safe.
          className="relative inline-grid h-4 w-4 place-items-center rounded-sm text-tertiary outline-none press-feedback before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50 motion-safe:animate-in fade-in-0 zoom-in-90 duration-150 ease-out-quint"
        >
          <X className="h-3 w-3" strokeWidth={2} />
        </button>
      )}
      {shortcutHint && !showClear && (
        <Kbd className="ml-1 shrink-0">{shortcutHint}</Kbd>
      )}
    </div>
  );
}
