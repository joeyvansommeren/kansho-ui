"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface ModelPickerOption {
  id: string;
  label: string;
  provider: "anthropic" | "openai";
  /** Reasoning-effort suffix shown after the label, e.g. "High". */
  effort?: string;
  /** Right-aligned price hint, e.g. "$5 / $25 per MTok". */
  pricingHint?: string;
  /** Group heading this option sits under. Ungrouped options render first. */
  group?: string;
  /** Group-level tag rendered beside the group heading, e.g. "limited budget". */
  tag?: string;
  disabled?: boolean;
  /** Hover tooltip explaining why a disabled option is unavailable. */
  disabledReason?: string;
}

export interface ModelPickerProps {
  options: ModelPickerOption[];
  value: string;
  onChange: (id: string) => void;
  /** Text shown on the trigger when `value` matches no option. */
  placeholder?: string;
  /** Menu alignment relative to the trigger. */
  align?: "start" | "end";
  /** Start with the menu open — handy for embedding and tests. */
  defaultOpen?: boolean;
  /** Extra classes for the trigger button. */
  className?: string;
}

function ProviderGlyph({ provider }: { provider: ModelPickerOption["provider"] }) {
  return (
    <span
      aria-hidden
      className="grid h-4 w-4 shrink-0 place-items-center rounded-[5px] bg-surface-muted text-[9px] font-semibold text-secondary"
    >
      {provider === "anthropic" ? "A" : "O"}
    </span>
  );
}

/**
 * ModelPicker — a single dropdown that lists models with a provider glyph,
 * label, optional effort suffix, and a right-aligned price hint. Options can be
 * grouped (with a heading and a group tag) and individually disabled (with a
 * hover reason). The single source for every model menu in the app.
 */
export function ModelPicker({
  options,
  value,
  onChange,
  placeholder = "Select model",
  align = "start",
  defaultOpen,
  className,
}: ModelPickerProps) {
  const selected = options.find((option) => option.id === value);

  // Preserve first-appearance order: ungrouped options first, then each group.
  const ungrouped = options.filter((option) => !option.group);
  const groupNames: string[] = [];
  const byGroup = new Map<string, ModelPickerOption[]>();
  for (const option of options) {
    if (!option.group) continue;
    if (!byGroup.has(option.group)) {
      byGroup.set(option.group, []);
      groupNames.push(option.group);
    }
    byGroup.get(option.group)!.push(option);
  }

  function renderRow(option: ModelPickerOption) {
    const isSelected = option.id === value;
    // The disabled reason lives in a hover Tooltip, which keyboard and screen
    // reader users never reach. Mirror it into an sr-only node tied to the row
    // via aria-describedby so the reason is announced on focus.
    const reasonId =
      option.disabled && option.disabledReason
        ? `model-picker-reason-${option.id}`
        : undefined;
    const row = (
      <DropdownMenu.Item
        key={option.id}
        aria-disabled={option.disabled || undefined}
        aria-describedby={reasonId}
        onSelect={(event) => {
          if (option.disabled) {
            event.preventDefault();
            return;
          }
          onChange(option.id);
        }}
        className={cn(
          "pr-2",
          option.disabled && "cursor-not-allowed text-disabled focus:text-disabled",
        )}
      >
        <ProviderGlyph provider={option.provider} />
        <span
          className={cn(
            "min-w-0 truncate text-[13px]",
            option.disabled ? "text-disabled" : "text-primary",
          )}
        >
          {option.label}
        </span>
        {option.effort && (
          <span className="shrink-0 text-[11px] text-tertiary">{option.effort}</span>
        )}
        <span className="ml-auto flex shrink-0 items-center gap-2 pl-3">
          {option.pricingHint && (
            <span className="font-mono text-[11px] text-tertiary">
              {option.pricingHint}
            </span>
          )}
          {isSelected && (
            <Check className="h-3.5 w-3.5 text-accent" strokeWidth={2} aria-hidden />
          )}
        </span>
        {reasonId && (
          <span id={reasonId} className="sr-only">
            {option.disabledReason}
          </span>
        )}
      </DropdownMenu.Item>
    );

    if (option.disabled && option.disabledReason) {
      return (
        <Tooltip key={option.id} content={option.disabledReason} side="left">
          {row}
        </Tooltip>
      );
    }
    return row;
  }

  return (
    <DropdownMenu.Root defaultOpen={defaultOpen}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={cn(
            "group flex h-7 items-center gap-1.5 rounded-md px-2 text-[13px] text-secondary outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50 data-[state=open]:bg-surface-hover",
            className,
          )}
        >
          {selected && <ProviderGlyph provider={selected.provider} />}
          <span className="max-w-[200px] truncate text-primary">
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown
            className="h-3.5 w-3.5 text-tertiary transition-transform duration-150 group-data-[state=open]:rotate-180"
            strokeWidth={1.8}
          />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        align={align}
        className={cn(
          "min-w-[260px]",
          // Origin-aware enter: the menu grows from its trigger (§16);
          // exits run faster than enters.
          "origin-(--radix-dropdown-menu-content-transform-origin) ease-out-quint duration-[180ms] data-[state=closed]:duration-[120ms]",
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 motion-reduce:animate-none!",
        )}
      >
        {ungrouped.map(renderRow)}
        {groupNames.map((groupName, index) => {
          const groupOptions = byGroup.get(groupName)!;
          const tag = groupOptions.find((option) => option.tag)?.tag;
          return (
            <React.Fragment key={groupName}>
              {(ungrouped.length > 0 || index > 0) && <DropdownMenu.Separator />}
              <DropdownMenu.Label className="flex items-center justify-between gap-2">
                <span>{groupName}</span>
                {tag && (
                  <span className="rounded-full border border-border-soft px-1.5 py-0.5 text-[9px] font-medium normal-case tracking-normal text-tertiary">
                    {tag}
                  </span>
                )}
              </DropdownMenu.Label>
              {groupOptions.map(renderRow)}
            </React.Fragment>
          );
        })}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}
