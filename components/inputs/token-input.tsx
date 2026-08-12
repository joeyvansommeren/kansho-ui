"use client";

import * as React from "react";
import { AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { type FieldStatus, fieldRing } from "./field";

export interface TokenInputProps {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  validate?: (token: string) => string | null;
  separators?: string[];
  status?: FieldStatus;
  maxTokens?: number;
  /** Cap how many chips are shown before a "+N more" badge appears. */
  maxVisible?: number;
  /** Threaded down by Field so the label and status message connect to the input. */
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  className?: string;
}

export function TokenInput({
  value,
  onChange,
  placeholder = "Add tag…",
  validate,
  separators = [",", "Enter", "Tab"],
  status = "default",
  maxTokens,
  maxVisible,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  className,
}: TokenInputProps) {
  const [draft, setDraft] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const tokenButtonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const errorId = React.useId();

  // A validation error is a blocking state, so it sits on the same ladder as
  // Field's error: it tints the wrapper, marks the input invalid, and is
  // announced. It overrides any passive status passed in from above.
  const effectiveStatus: FieldStatus = error ? "error" : status;
  const inputDescribedBy =
    [describedBy, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  function commit(raw: string) {
    const token = raw.trim();
    if (!token) return;
    if (maxTokens !== undefined && value.length >= maxTokens) {
      setError(`Limit is ${maxTokens}.`);
      return;
    }
    if (value.includes(token)) {
      setError("Already added.");
      return;
    }
    const msg = validate?.(token) ?? null;
    if (msg) {
      setError(msg);
      return;
    }
    setError(null);
    onChange([...value, token]);
    setDraft("");
  }

  function removeToken(index: number) {
    const nextValue = value.filter((_, i) => i !== index);
    onChange(nextValue);
    requestAnimationFrame(() => {
      const nextFocusTarget =
        tokenButtonRefs.current[Math.min(index, nextValue.length - 1)];
      if (nextFocusTarget) {
        nextFocusTarget.focus();
      } else {
        inputRef.current?.focus();
      }
    });
  }

  function focusToken(index: number) {
    tokenButtonRefs.current[index]?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (separators.includes(e.key)) {
      e.preventDefault();
      commit(draft);
    } else if (
      e.key === "ArrowLeft" &&
      draft.length === 0 &&
      value.length > 0
    ) {
      e.preventDefault();
      focusToken(value.length - 1);
    } else if (e.key === "Backspace" && draft.length === 0 && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  function onTokenKeyDown(
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (index > 0) {
        focusToken(index - 1);
      }
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (index < value.length - 1) {
        focusToken(index + 1);
      } else {
        inputRef.current?.focus();
      }
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      removeToken(index);
    }
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div
        className={cn(
          "flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border bg-surface px-1.5 py-1 transition-[border-color,box-shadow] duration-150 focus-within:ring-2",
          fieldRing(effectiveStatus),
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {(maxVisible !== undefined ? value.slice(0, maxVisible) : value).map(
          (token, index) => (
            // Keyed by token, so only newly added chips run the entrance.
            // Chip geometry per design.md §12 / Tag: pill, 11px/500.
            <span
              key={token}
              className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium leading-4 text-primary animate-enter-up"
            >
              {token}
              <button
                type="button"
                ref={(node) => {
                  tokenButtonRefs.current[index] = node;
                }}
                aria-label={`Remove ${token}`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeToken(index);
                }}
                onKeyDown={(e) => onTokenKeyDown(e, index)}
                className="relative -mr-1 inline-grid h-3.5 w-3.5 place-items-center rounded-full text-tertiary outline-none transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <X className="h-3 w-3" strokeWidth={2} />
              </button>
            </span>
          ),
        )}
        {maxVisible !== undefined && value.length > maxVisible && (
          <span
            aria-label={`${value.length - maxVisible} more items not shown`}
            className="inline-flex select-none items-center rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium leading-4 text-tertiary"
          >
            +{value.length - maxVisible} more
          </span>
        )}
        <input
          ref={inputRef}
          id={id}
          aria-describedby={inputDescribedBy}
          aria-invalid={error ? true : ariaInvalid}
          value={draft}
          onChange={(e) => {
            setError(null);
            setDraft(e.target.value);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => draft.length > 0 && commit(draft)}
          placeholder={value.length === 0 ? placeholder : ""}
          className="min-w-[80px] flex-1 bg-transparent px-1 text-[13px] leading-5 text-primary placeholder:text-tertiary outline-none"
        />
      </div>
      {error && (
        <div
          id={errorId}
          role="alert"
          className="flex items-center gap-1 text-[11px] font-medium text-danger-strong motion-safe:animate-in fade-in-0 slide-in-from-bottom-1 duration-150 ease-out-quint"
        >
          <span className="shrink-0">
            <AlertCircle className="h-3 w-3" strokeWidth={1.8} />
          </span>
          <span className="leading-4">{error}</span>
        </div>
      )}
    </div>
  );
}
