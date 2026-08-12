"use client";

import * as React from "react";
import { Check, Copy, ExternalLink, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { type FieldStatus, fieldRing } from "./field";

export interface CopyableFieldProps {
  value: string;
  /**
   * `secret` masks the value behind dots with a reveal toggle (obfuscation
   * only — there is no auth here). `url` adds an open-in-new-tab action.
   * `code` renders the value in Geist Mono.
   */
  type?: "text" | "secret" | "url" | "code";
  label?: string;
  status?: FieldStatus;
  className?: string;
  ref?: React.Ref<HTMLInputElement>;
}

/**
 * Read-only field that displays a value plus a copy action — API keys, run IDs,
 * webhook URLs, model identifiers. Display-only: the value can be selected and
 * copied but never edited. Copy gives the same 1.2 s confirmation as
 * {@link PasswordInput}, with the icon swapping to a check.
 */
export function CopyableField({ value, type = "text", label, status = "default", className, ref }: CopyableFieldProps) {
  const autoId = React.useId();
  const inputId = `${autoId}-copyable`;
  const [copied, setCopied] = React.useState(false);
  const [revealed, setRevealed] = React.useState(false);

  const isSecret = type === "secret";
  const isUrl = type === "url";
  const masked = isSecret && !revealed;
  const disabled = status === "disabled";
  // `code` is always mono; a revealed secret shares the password field's mono
  // treatment so the characters stay unambiguous.
  const mono = type === "code" || (isSecret && revealed);
  const hasSecondaryAction = isSecret || isUrl;

  async function copy() {
    if (!value || disabled) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore — clipboard may be unavailable
    }
  }

  const control = (
    <div
      className={cn(
        "flex h-8 items-center gap-1.5 rounded-md border bg-surface px-2 transition-[border-color,box-shadow] duration-150 focus-within:ring-2",
        fieldRing(status),
        className,
      )}
    >
      <input
        ref={ref}
        id={inputId}
        readOnly
        aria-label={label ? undefined : "Copyable value"}
        type={masked ? "password" : "text"}
        value={value}
        tabIndex={disabled ? -1 : 0}
        // Select the whole value on focus so keyboard users can copy without a
        // round-trip through the button.
        onFocus={(e) => e.currentTarget.select()}
        className={cn(
          "min-w-0 flex-1 cursor-default select-all bg-transparent text-[13px] leading-5 text-primary outline-none",
          mono && "font-mono tracking-[0.04em]",
          disabled && "text-disabled",
        )}
      />
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
      {isSecret && (
        <button
          type="button"
          disabled={disabled}
          aria-label={revealed ? "Hide value" : "Reveal value"}
          aria-pressed={revealed}
          onClick={() => setRevealed((r) => !r)}
          className="relative inline-grid h-5 w-5 place-items-center rounded-sm text-tertiary outline-none press-feedback before:absolute before:-inset-1 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:text-disabled disabled:hover:bg-transparent"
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
      {isUrl && (
        <a
          href={disabled ? undefined : value}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Open in new tab"
          aria-disabled={disabled || undefined}
          className="relative inline-grid h-5 w-5 place-items-center rounded-sm text-tertiary outline-none before:absolute before:-inset-1 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50 aria-disabled:pointer-events-none aria-disabled:text-disabled"
        >
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
        </a>
      )}
      {hasSecondaryAction && (
        <span className="h-4 w-px shrink-0 bg-border-soft" />
      )}
      <button
        type="button"
        disabled={disabled}
        aria-label={copied ? "Copied" : label ? `Copy ${label}` : "Copy"}
        onClick={copy}
        className={cn(
          "relative inline-grid h-5 w-5 place-items-center rounded-sm outline-none press-feedback before:absolute before:-inset-1 before:content-[''] hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:text-disabled disabled:hover:bg-transparent",
          copied
            ? "text-success-strong"
            : "text-tertiary hover:text-secondary",
        )}
      >
        {/* Copy→check is a genuine state swap: both icons cross-fade (§16). */}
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
    </div>
  );

  if (!label) return control;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-[12px] font-medium text-primary"
      >
        {label}
      </label>
      {control}
    </div>
  );
}
