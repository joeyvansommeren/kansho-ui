"use client";

import * as React from "react";
import { ChevronRight, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Kbd } from "@/components/ui/kbd";

export interface CommandSuggestion {
  id: string;
  label: string;
  hint?: string;
}

export interface CommandInputProps {
  value?: string;
  onValueChange?: (v: string) => void;
  prefix?: string;
  placeholder?: string;
  suggestions?: CommandSuggestion[];
  onSubmit?: (v: string) => void;
  /** Threaded down by Field so the label and status message connect to the input. */
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-label"?: string;
  className?: string;
}

export function CommandInput({
  value,
  onValueChange,
  prefix = "/",
  placeholder = "Type a command…",
  suggestions = [],
  onSubmit,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  className,
}: CommandInputProps) {
  const [internal, setInternal] = React.useState("");
  const [open, setOpen] = React.useState(true);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const listboxId = React.useId();
  const v = value ?? internal;
  const setV = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const showSuggestions = open && v.startsWith(prefix) && suggestions.length > 0;
  const query = v.slice(prefix.length).toLowerCase();
  const matches = showSuggestions
    ? suggestions.filter((s) => s.label.toLowerCase().includes(query))
    : [];
  const activeSuggestion =
    activeIndex >= 0 && activeIndex < matches.length
      ? matches[activeIndex]
      : null;

  function selectSuggestion(suggestion: CommandSuggestion) {
    setV(`${prefix}${suggestion.label} `);
    setOpen(false);
    setActiveIndex(-1);
  }

  return (
    <div className={cn("relative", className)}>
      <div className="flex h-9 items-center gap-1.5 rounded-md border border-border-default bg-surface px-2 transition-[border-color,box-shadow] duration-150 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/50">
        <Terminal className="h-3.5 w-3.5 text-tertiary" strokeWidth={1.8} />
        <input
          id={id}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={showSuggestions ? listboxId : undefined}
          aria-activedescendant={
            activeSuggestion ? `${listboxId}-${activeSuggestion.id}` : undefined
          }
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid}
          aria-label={ariaLabel}
          value={v}
          onChange={(e) => {
            setV(e.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && showSuggestions && matches.length > 0) {
              e.preventDefault();
              setActiveIndex((current) =>
                current < matches.length - 1 ? current + 1 : 0,
              );
            } else if (
              e.key === "ArrowUp" &&
              showSuggestions &&
              matches.length > 0
            ) {
              e.preventDefault();
              setActiveIndex((current) =>
                current > 0 ? current - 1 : matches.length - 1,
              );
            } else if (e.key === "Enter") {
              if (activeSuggestion) {
                e.preventDefault();
                selectSuggestion(activeSuggestion);
              } else {
                onSubmit?.(v);
              }
            } else if (e.key === "Escape" && showSuggestions) {
              e.preventDefault();
              setOpen(false);
              setActiveIndex(-1);
            }
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent font-mono text-[13px] leading-5 text-primary placeholder:text-tertiary outline-none"
        />
        <Kbd>↵</Kbd>
      </div>
      {showSuggestions && (
        <div
          id={listboxId}
          role="listbox"
          // Non-Radix panel: enters from its top edge (it always drops below
          // the input), fade + zoom-from-95, gated behind motion-safe.
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-10 overflow-hidden rounded-md bg-surface p-1 shadow-elevated origin-top motion-safe:animate-in fade-in-0 zoom-in-95 duration-150 ease-out-quint"
        >
          {matches.length === 0 ? (
            <div className="px-2 py-2 text-pretty text-[12px] text-tertiary">
              No matching commands.
            </div>
          ) : (
            matches.map((s, index) => (
              <button
                type="button"
                key={s.id}
                id={`${listboxId}-${s.id}`}
                role="option"
                aria-selected={activeIndex === index}
                onClick={() => {
                  selectSuggestion(s);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
                  activeIndex === index && "bg-surface-hover",
                )}
              >
                <ChevronRight
                  className="h-3 w-3 text-tertiary"
                  strokeWidth={1.8}
                />
                <span className="flex-1 font-mono text-[12px] text-primary">
                  {prefix}
                  {s.label}
                </span>
                {s.hint && (
                  <span className="text-[11px] text-tertiary">{s.hint}</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
