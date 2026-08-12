"use client";

import * as React from "react";
import { AlertCircle, Check, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InlineEditableProps {
  value: string;
  onCommit: (next: string) => void;
  placeholder?: string;
  multiline?: boolean;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  validate?: (v: string) => string | null;
}

const SIZE: Record<NonNullable<InlineEditableProps["size"]>, string> = {
  sm: "text-[12px] leading-4",
  md: "text-[13px] leading-5",
  lg: "text-[15px] leading-6 font-medium",
};

export function InlineEditable({
  value,
  onCommit,
  placeholder = "Empty",
  multiline = false,
  label,
  size = "md",
  className,
  validate,
}: InlineEditableProps) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(value);
  const [error, setError] = React.useState<string | null>(null);
  const errorId = React.useId();

  function start() {
    setDraft(value);
    setError(null);
    setEditing(true);
  }

  function cancel() {
    setEditing(false);
    setError(null);
  }

  function commit() {
    const msg = validate?.(draft) ?? null;
    if (msg) {
      setError(msg);
      return;
    }
    onCommit(draft);
    setEditing(false);
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (e.key === "Enter" && !multiline) {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && multiline) {
      e.preventDefault();
      commit();
    }
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={start}
        aria-label={label ? `Edit ${label}` : "Edit"}
        className={cn(
          "group flex w-full min-w-0 max-w-full items-center gap-1 rounded-sm px-1 py-0.5 text-left outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
          SIZE[size],
          className,
        )}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate",
            value.length === 0 ? "text-tertiary italic" : "text-primary",
          )}
        >
          {value.length === 0 ? placeholder : value}
        </span>
        <Pencil
          className="h-3 w-3 shrink-0 text-tertiary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          strokeWidth={1.8}
        />
      </button>
    );
  }

  const hasError = Boolean(error);
  return (
    <div className={cn("flex flex-col gap-1", className)}>
    <div
      className={cn(
        "flex items-start gap-1 rounded-sm border bg-surface px-1 py-0.5 focus-within:ring-2",
        // The display→edit swap adds a border and buttons; a 150ms fade keeps
        // the content change from popping. Gated behind motion-safe.
        "motion-safe:animate-in fade-in-0 duration-150 ease-out-quint",
        hasError
          ? "border-danger-strong focus-within:border-danger-strong focus-within:ring-danger-strong/20"
          : "border-border-default focus-within:border-accent focus-within:ring-accent/50",
        SIZE[size],
      )}
    >
      {multiline ? (
        <textarea
          autoFocus
          value={draft}
          onChange={(e) => {
            if (error) setError(null);
            setDraft(e.target.value);
          }}
          onKeyDown={onKey}
          aria-label={label ? `Edit ${label}` : "Edit value"}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : undefined}
          rows={3}
          className="min-w-0 flex-1 resize-none bg-transparent px-1 text-primary outline-none"
        />
      ) : (
        <input
          autoFocus
          value={draft}
          onChange={(e) => {
            if (error) setError(null);
            setDraft(e.target.value);
          }}
          onKeyDown={onKey}
          aria-label={label ? `Edit ${label}` : "Edit value"}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : undefined}
          className="min-w-0 flex-1 truncate bg-transparent px-1 text-primary outline-none"
        />
      )}
      <div className="flex items-center gap-0.5 pt-0.5">
        <button
          type="button"
          aria-label="Commit"
          onClick={commit}
          className="relative inline-grid h-5 w-5 place-items-center rounded-sm text-secondary outline-none press-feedback before:absolute before:-inset-1 before:content-[''] hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <Check className="h-3 w-3" strokeWidth={2} />
        </button>
        <button
          type="button"
          aria-label="Cancel"
          onClick={cancel}
          className="relative inline-grid h-5 w-5 place-items-center rounded-sm text-secondary outline-none press-feedback before:absolute before:-inset-1 before:content-[''] hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <X className="h-3 w-3" strokeWidth={2} />
        </button>
      </div>
    </div>
      {error && (
        <span
          id={errorId}
          role="alert"
          className="inline-flex items-center gap-1 text-[12px] text-danger-strong motion-safe:animate-in fade-in-0 slide-in-from-bottom-1 duration-150 ease-out-quint"
        >
          <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden />
          {error}
        </span>
      )}
    </div>
  );
}
