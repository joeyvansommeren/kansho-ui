"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Command as CommandPrimitive } from "cmdk";
import { ChevronDown, Search } from "lucide-react";
import { Spinner } from "@/components/loaders/spinner";
import { cn } from "@/lib/utils";
import { type FieldStatus, fieldRing } from "./field";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  group?: string;
}

export interface ComboboxProps {
  value?: string;
  onValueChange?: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  emptyLabel?: string;
  emptyHint?: string;
  status?: FieldStatus;
  allowCustom?: boolean;
  disabled?: boolean;
  loading?: boolean;
  defaultOpen?: boolean;
  defaultQuery?: string;
  /** Threaded down by Field so the label and status message connect to the trigger. */
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  className?: string;
}

export function Combobox({
  value,
  onValueChange,
  options,
  placeholder = "Select or type…",
  emptyLabel = "Nothing matches your search.",
  emptyHint,
  status = "default",
  allowCustom = false,
  disabled = false,
  loading = false,
  defaultOpen = false,
  defaultQuery = "",
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  className,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const [query, setQuery] = React.useState(defaultQuery);
  const [highlightValue, setHighlightValue] = React.useState(value ?? "");
  const [listId, setListId] = React.useState<string>();
  const captureListId = React.useCallback((node: HTMLDivElement | null) => {
    if (node) setListId(node.id);
  }, []);
  const selected = options.find((option) => option.value === value);

  const groups = React.useMemo(() => {
    const map = new Map<string | undefined, ComboboxOption[]>();
    for (const option of options) {
      const existing = map.get(option.group);
      if (existing) existing.push(option);
      else map.set(option.group, [option]);
    }
    return Array.from(map.entries());
  }, [options]);

  const commit = (next: string) => {
    if (disabled || loading) return;
    onValueChange?.(next);
    setQuery("");
    setOpen(false);
  };

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setHighlightValue(value ?? options[0]?.value ?? "");
        }
        setOpen(next);
      }}
    >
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
          disabled={disabled || loading}
          className={cn(
            "group flex h-8 w-full items-center gap-1.5 rounded-md border bg-surface px-2 text-left transition-[border-color,box-shadow] duration-150 focus-visible:ring-2 outline-none",
            fieldRing(disabled ? "disabled" : status),
            (disabled || loading) && "cursor-not-allowed",
            className,
          )}
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-[13px]",
              selected ? "text-primary" : "text-tertiary",
            )}
          >
            {selected?.label ?? placeholder}
          </span>
          {loading ? (
            <Spinner size="sm" className="text-tertiary" />
          ) : (
            <ChevronDown
              className="h-3.5 w-3.5 shrink-0 text-tertiary transition-transform duration-150 group-data-[state=open]:rotate-180"
              strokeWidth={1.8}
            />
          )}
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
          <CommandPrimitive
            label="Search options"
            value={highlightValue}
            onValueChange={setHighlightValue}
            className="flex flex-col"
          >
            <div className="flex h-9 items-center gap-1.5 border-b border-border-soft px-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
              <CommandPrimitive.Input
                value={query}
                onValueChange={setQuery}
                placeholder={placeholder}
                className="min-w-0 flex-1 bg-transparent text-[13px] leading-5 text-primary placeholder:text-tertiary outline-none"
              />
            </div>
            <CommandPrimitive.List ref={captureListId} className="max-h-[260px] overflow-y-auto p-1">
              {loading ? (
                <div className="flex items-center gap-2 px-2 py-2 text-[12px] text-tertiary">
                  <Spinner size="sm" />
                  Loading options
                </div>
              ) : (
                <>
                  <CommandPrimitive.Empty className="flex flex-col gap-1 px-2 py-3">
                    <span className="text-pretty text-[12px] font-medium text-secondary">{emptyLabel}</span>
                    {emptyHint && !allowCustom && (
                      <span className="text-[11px] text-tertiary">{emptyHint}</span>
                    )}
                    {allowCustom && query && (
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => commit(query)}
                        className="rounded-sm px-1 py-1 text-left text-[12px] font-medium text-accent outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50"
                      >
                        Add “{query}”
                      </button>
                    )}
                  </CommandPrimitive.Empty>
                  {groups.map(([group, groupOptions]) => (
                    <CommandPrimitive.Group
                      key={group ?? "ungrouped"}
                      heading={group}
                      className={cn(
                        "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2",
                        "[&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-tertiary",
                        "first:[&_[cmdk-group-heading]]:pt-1",
                      )}
                    >
                      {groupOptions.map((option) => {
                        const active = option.value === value;
                        return (
                          <CommandPrimitive.Item
                            key={option.value}
                            value={option.value}
                            keywords={[option.label, option.description].filter(Boolean) as string[]}
                            onSelect={() => commit(option.value)}
                            className={cn(
                              "relative flex w-full cursor-default items-start overflow-hidden rounded-sm py-1.5 pl-3.5 pr-2 text-left outline-none transition-colors",
                              "data-[selected=true]:bg-surface-hover",
                              // Selection is semantic: accent-soft tint + accent
                              // bar; cmdk's highlight still wins on hover.
                              active && "bg-accent-soft",
                            )}
                          >
                            {active && (
                              <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent" />
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-medium text-primary">
                                {option.label}
                              </span>
                              {option.description && (
                                <span className="block truncate text-[11px] text-tertiary">
                                  {option.description}
                                </span>
                              )}
                            </span>
                          </CommandPrimitive.Item>
                        );
                      })}
                    </CommandPrimitive.Group>
                  ))}
                </>
              )}
            </CommandPrimitive.List>
          </CommandPrimitive>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
