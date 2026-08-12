"use client";

import * as React from "react";
import { Check, Copy, Eye, EyeOff, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { type FieldStatus, fieldRing } from "./field";

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  status?: FieldStatus;
  mode?: "current" | "new";
  showCopy?: boolean;
  showReveal?: boolean;
  leadingIcon?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

export function PasswordInput({
  status = "default",
  mode = "current",
  showCopy = true,
  showReveal = true,
  leadingIcon = true,
  className,
  autoComplete,
  defaultValue,
  value,
  onChange,
  ref,
  ...props
}: PasswordInputProps) {
  const [revealed, setRevealed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [internal, setInternal] = React.useState(() => defaultValue?.toString() ?? "");
  const current = value !== undefined ? String(value) : internal;
  const resolvedAutoComplete =
    autoComplete ?? (mode === "new" ? "new-password" : "current-password");

  async function copy() {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore — clipboard may be unavailable
    }
  }

  return (
    <div
      className={cn(
        "flex h-8 items-center gap-1.5 rounded-md border bg-surface px-2 transition-[border-color,box-shadow] duration-150 focus-within:ring-2",
        fieldRing(status),
        className,
      )}
    >
      {leadingIcon && (
        <Lock
          className="h-3.5 w-3.5 shrink-0 text-tertiary"
          strokeWidth={1.8}
        />
      )}
      <input
        ref={ref}
        type={revealed ? "text" : "password"}
        value={value as string | undefined}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={(e) => {
          if (value === undefined) setInternal(e.target.value);
          onChange?.(e);
        }}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-[13px] leading-5 text-primary placeholder:text-tertiary outline-none",
          revealed && "font-mono tracking-[0.04em]",
        )}
        autoComplete={resolvedAutoComplete}
        {...props}
      />
      <span className="sr-only" aria-live="polite">
        {copied ? "Password copied" : ""}
      </span>
      {showReveal && (
        <button
          type="button"
          aria-label={revealed ? "Hide value" : "Reveal value"}
          aria-pressed={revealed}
          onClick={() => setRevealed((r) => !r)}
          className="relative inline-grid h-5 w-5 place-items-center rounded-sm text-tertiary outline-none press-feedback before:absolute before:-inset-1 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          {/* Both icons stay in the DOM; the active one cross-fades in (§16). */}
          <span
            className={cn(
              "absolute inset-0 grid place-items-center icon-swap-state",
              revealed ? "icon-swap-inactive" : "icon-swap-active",
            )}
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
          <span
            className={cn(
              "absolute inset-0 grid place-items-center icon-swap-state",
              revealed ? "icon-swap-active" : "icon-swap-inactive",
            )}
          >
            <EyeOff className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
        </button>
      )}
      {showReveal && showCopy && current.length > 0 && (
        <span className="h-4 w-px shrink-0 bg-border-soft" />
      )}
      {showCopy && current.length > 0 && (
        <button
          type="button"
          aria-label={copied ? "Copied" : "Copy"}
          onClick={copy}
          className={cn(
            "relative inline-grid h-5 w-5 place-items-center rounded-sm outline-none press-feedback before:absolute before:-inset-1 before:content-[''] hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
            copied
              ? "text-success-strong"
              : "text-tertiary hover:text-secondary",
          )}
        >
          {/* Copy→check confirmation — same 1.2 s swap as CopyableField (§16). */}
          <span
            className={cn(
              "absolute inset-0 grid place-items-center icon-swap-state",
              copied ? "icon-swap-inactive" : "icon-swap-active",
            )}
          >
            <Copy className="h-3 w-3" strokeWidth={1.8} />
          </span>
          <span
            className={cn(
              "absolute inset-0 grid place-items-center icon-swap-state",
              copied ? "icon-swap-active" : "icon-swap-inactive",
            )}
          >
            <Check className="h-3 w-3" strokeWidth={2.4} />
          </span>
        </button>
      )}
    </div>
  );
}
