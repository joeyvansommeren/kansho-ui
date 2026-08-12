"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Command as CommandPrimitive } from "cmdk";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { type FieldStatus, fieldRing } from "./field";

export interface MultiSelectOption {
  value: string;
  label: string;
  hint?: string;
}

export interface MultiSelectProps {
  value: string[];
  onChange: (next: string[]) => void;
  options: MultiSelectOption[];
  placeholder?: string;
  emptyLabel?: string;
  emptyHint?: string;
  status?: FieldStatus;
  /** When true, suppresses the removable chip row below the trigger. */
  inlineChips?: boolean;
  /** Threaded down by Field so the label and status message connect to the trigger. */
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  className?: string;
}

/**
 * Trigger shows a summary ("3 selected"). Removable chips render as a
 * sibling row beneath the trigger so the trigger stays a single button
 * and every chip's remove control is a real `<button>`.
 */
export function MultiSelect({
  value,
  onChange,
  options,
  placeholder = "Select…",
  emptyLabel = "Nothing matches your filter.",
  emptyHint = "Try a shorter query.",
  status = "default",
  inlineChips = false,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  className,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [listId, setListId] = React.useState<string>();
  const captureListId = React.useCallback((node: HTMLDivElement | null) => {
    if (node) setListId(node.id);
  }, []);

  const toggle = (next: string) => {
    if (value.includes(next)) onChange(value.filter((entry) => entry !== next));
    else onChange([...value, next]);
  };

  // One Set shared by both per-option membership checks (the filter here and
  // `active` in the list) — O(1) lookups instead of rescanning `value`.
  const selectedValues = new Set(value);
  const selected = options.filter((option) => selectedValues.has(option.value));
  const summary =
    selected.length === 0
      ? placeholder
      : selected.length === 1
        ? selected[0].label
        : `${selected.length} selected`;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger asChild>
          <button
            type="button"
            role="combobox"
            id={id}
            aria-haspopup="listbox"
            aria-controls={listId}
            aria-expanded={open}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={describedBy}
            data-invalid={ariaInvalid ?? (status === "error" || undefined)}
            aria-invalid={ariaInvalid ?? (status === "error" || undefined)}
            className={cn(
              "group flex h-8 w-full items-center gap-1.5 rounded-md border bg-surface px-2 text-left text-[13px] outline-none transition-[border-color,box-shadow] duration-150 focus-visible:ring-2",
              fieldRing(status),
            )}
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                selected.length === 0 ? "text-tertiary" : "text-primary",
              )}
            >
              {summary}
            </span>
            <ChevronDown
              className="h-3.5 w-3.5 shrink-0 text-tertiary transition-transform duration-150 group-data-[state=open]:rotate-180"
              strokeWidth={1.8}
            />
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={4}
            className={cn(
              "z-50 w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-md bg-surface shadow-elevated outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
              // Origin-aware enter: the panel grows from its trigger (§16);
              // exits run faster than enters.
              "origin-(--radix-popover-content-transform-origin) ease-out-quint duration-[180ms] data-[state=closed]:duration-[120ms]",
              "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 motion-reduce:animate-none!",
            )}
          >
            <CommandPrimitive label="Filter options">
              <div className="border-b border-border-soft p-1.5">
                <CommandPrimitive.Input
                  placeholder="Filter…"
                  className="h-7 w-full rounded-sm bg-transparent px-1.5 text-[12px] text-primary placeholder:text-tertiary outline-none"
                />
              </div>
              <CommandPrimitive.List ref={captureListId} aria-multiselectable="true" className="max-h-[260px] overflow-y-auto p-1">
                <CommandPrimitive.Empty className="flex flex-col gap-0.5 px-2 py-3">
                  <span className="text-pretty text-[12px] font-medium text-secondary">{emptyLabel}</span>
                  {emptyHint && (
                    <span className="text-[11px] text-tertiary">{emptyHint}</span>
                  )}
                </CommandPrimitive.Empty>
                {options.map((option) => {
                  const active = selectedValues.has(option.value);
                  return (
                    <CommandPrimitive.Item
                      key={option.value}
                      value={option.value}
                      keywords={[option.label, option.hint].filter(Boolean) as string[]}
                      onSelect={() => toggle(option.value)}
                      role="option"
                      aria-selected={active}
                      className={cn(
                        "flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-left outline-none transition-colors",
                        // Keyboard/pointer highlight stays neutral; the selected
                        // row takes the accent tint, matching Select's grammar.
                        "data-[selected=true]:bg-surface-hover",
                        active && "bg-accent-soft",
                      )}
                    >
                      {/* Mirrors the kit Checkbox's checked treatment. */}
                      <span
                        className={cn(
                          "grid h-4 w-4 shrink-0 place-items-center rounded-sm border transition-[background-color,border-color] duration-150",
                          active
                            ? "border-primary bg-primary text-inverse"
                            : "border-border-default",
                        )}
                      >
                        {active && <Check className="h-3 w-3" strokeWidth={2} />}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-primary">
                        {option.label}
                      </span>
                      {option.hint && (
                        <span className="text-[11px] text-tertiary">{option.hint}</span>
                      )}
                    </CommandPrimitive.Item>
                  );
                })}
              </CommandPrimitive.List>
            </CommandPrimitive>
            {selected.length > 0 && (
              <div className="flex items-center justify-between border-t border-border-soft px-2 py-1 text-[11px] text-tertiary">
                <span>{selected.length} selected</span>
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="rounded-sm px-1 font-medium text-secondary outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  Clear all
                </button>
              </div>
            )}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      {!inlineChips && selected.length > 0 && (
        <ul
          aria-label="Selected options"
          className="flex max-h-24 flex-wrap gap-1 overflow-y-auto"
        >
          {selected.map((option) => (
            // Keyed by value, so only newly added chips run the entrance.
            <li key={option.value} className="animate-enter-up">
              {/* Chip geometry per design.md §12 / Tag: pill, 11px/500. */}
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium leading-4 text-primary">
                {option.label}
                <button
                  type="button"
                  aria-label={`Remove ${option.label}`}
                  onClick={() => toggle(option.value)}
                  className="relative -mr-1 inline-grid h-3.5 w-3.5 place-items-center rounded-full text-tertiary outline-none transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  <X className="h-3 w-3" strokeWidth={2} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
