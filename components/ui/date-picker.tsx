"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { DayPicker, type DateRange as DayPickerRange, type Matcher } from "react-day-picker";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { type FieldStatus, fieldRing } from "@/components/inputs/field";

export type DateRange = { from?: Date; to?: Date };

export interface DatePickerProps {
  value?: Date;
  range?: DateRange;
  onValueChange?: (value?: Date) => void;
  onRangeChange?: (range: DateRange) => void;
  mode?: "single" | "range";
  placeholder?: string;
  status?: FieldStatus;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[] | Matcher | Matcher[] | ((date: Date) => boolean);
  defaultOpen?: boolean;
  className?: string;
}

// Module-scope default keeps the reference stable across renders, so the
// disabled-matchers memos below don't rebuild every render.
const NO_DISABLED_DATES: Matcher[] = [];

export function DatePicker({
  value,
  range,
  onValueChange,
  onRangeChange,
  mode = "single",
  placeholder = "Select date",
  status = "default",
  disabled = false,
  minDate,
  maxDate,
  disabledDates = NO_DISABLED_DATES,
  defaultOpen = false,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const today = React.useMemo(() => new Date(), []);
  const label = mode === "range" ? formatRange(range) : value ? formatDate(value) : "";
  const hasValue = mode === "range" ? Boolean(range?.from) : Boolean(value);

  const disabledMatchers = React.useMemo<Matcher[]>(() => {
    const matchers: Matcher[] = [];
    if (minDate) matchers.push({ before: stripTime(minDate) });
    if (maxDate) matchers.push({ after: stripTime(maxDate) });
    if (Array.isArray(disabledDates)) {
      matchers.push(...disabledDates);
    } else if (disabledDates) {
      matchers.push(disabledDates);
    }
    return matchers;
  }, [minDate, maxDate, disabledDates]);

  const handleSingleSelect = (next: Date | undefined) => {
    onValueChange?.(next);
    if (next) setOpen(false);
  };

  const handleRangeSelect = (next: DayPickerRange | undefined) => {
    const normalized: DateRange = { from: next?.from, to: next?.to };
    onRangeChange?.(normalized);
    if (normalized.from && normalized.to) setOpen(false);
  };

  const clear = () => {
    if (mode === "range") onRangeChange?.({});
    else onValueChange?.(undefined);
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded-md border bg-surface px-2.5 text-left text-[13px] outline-none transition-[border-color,box-shadow] duration-150 focus-visible:ring-2",
            fieldRing(disabled ? "disabled" : status),
            disabled && "cursor-not-allowed",
            className,
          )}
        >
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
          <span className={cn("min-w-0 flex-1 truncate tabular-nums", label ? "text-primary" : "text-tertiary")}>
            {label || placeholder}
          </span>
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 text-tertiary"
            strokeWidth={1.8}
            aria-hidden
          />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          className={cn(
            "z-50 w-auto rounded-lg bg-surface p-2 shadow-elevated outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            // Origin-aware: the calendar grows from its trigger, exits faster.
            "origin-(--radix-popover-content-transform-origin)",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-150 data-[state=open]:ease-out-quint",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-100",
            "motion-reduce:animate-none!",
          )}
        >
          {mode === "range" ? (
            <DayPicker
              mode="range"
              selected={range ? { from: range.from, to: range.to } : undefined}
              onSelect={handleRangeSelect}
              defaultMonth={range?.from ?? today}
              disabled={disabledMatchers}
              weekStartsOn={1}
              showOutsideDays
              classNames={dayPickerClassNames}
              components={dayPickerComponents}
            />
          ) : (
            <DayPicker
              mode="single"
              selected={value}
              onSelect={handleSingleSelect}
              defaultMonth={value ?? today}
              disabled={disabledMatchers}
              weekStartsOn={1}
              showOutsideDays
              classNames={dayPickerClassNames}
              components={dayPickerComponents}
            />
          )}
          {hasValue && (
            <div className="mt-1 flex items-center justify-end border-t border-border-soft pt-1.5">
              <button
                type="button"
                onClick={clear}
                className="rounded-sm px-2 py-1 text-[12px] font-medium text-secondary press-feedback outline-none hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                Clear
              </button>
            </div>
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/**
 * The calendar surface rendered inline (in normal page flow) instead of in a
 * floating popover. Used by docs/demo pages to show open-calendar states
 * without overlapping sibling content.
 */
export function DatePickerCalendar({
  value,
  onValueChange,
  minDate,
  maxDate,
  disabledDates = NO_DISABLED_DATES,
  className,
}: Pick<
  DatePickerProps,
  "value" | "onValueChange" | "minDate" | "maxDate" | "disabledDates" | "className"
>) {
  const today = React.useMemo(() => new Date(), []);
  const disabledMatchers = React.useMemo<Matcher[]>(() => {
    const matchers: Matcher[] = [];
    if (minDate) matchers.push({ before: stripTime(minDate) });
    if (maxDate) matchers.push({ after: stripTime(maxDate) });
    if (Array.isArray(disabledDates)) {
      matchers.push(...disabledDates);
    } else if (disabledDates) {
      matchers.push(disabledDates);
    }
    return matchers;
  }, [minDate, maxDate, disabledDates]);

  return (
    <div className={cn("w-fit rounded-lg border border-border-soft bg-surface p-2", className)}>
      <DayPicker
        mode="single"
        selected={value}
        onSelect={(next) => onValueChange?.(next)}
        defaultMonth={value ?? today}
        disabled={disabledMatchers}
        weekStartsOn={1}
        showOutsideDays
        classNames={dayPickerClassNames}
        components={dayPickerComponents}
      />
    </div>
  );
}

const dayPickerClassNames: Partial<Record<string, string>> = {
  root: "relative p-0 text-[12px]",
  months: "flex flex-col gap-2",
  month: "space-y-2",
  month_caption: "flex items-center justify-center h-7 text-[13px] font-semibold text-primary",
  caption_label: "px-1",
  nav: "absolute right-2 top-2 flex items-center gap-1",
  button_previous:
    "grid h-7 w-7 place-items-center rounded-sm text-icon-muted press-feedback outline-none hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50",
  button_next:
    "grid h-7 w-7 place-items-center rounded-sm text-icon-muted press-feedback outline-none hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50",
  weekdays: "grid grid-cols-7",
  weekday: "grid h-6 place-items-center text-[10px] font-medium uppercase tracking-[0.04em] text-tertiary",
  week: "grid grid-cols-7 gap-1",
  day: "p-0",
  day_button:
    "grid h-8 w-8 place-items-center rounded-sm text-[12px] font-medium tabular-nums text-secondary outline-none transition-colors duration-150 hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50",
  outside: "text-tertiary",
  disabled: "cursor-not-allowed text-disabled line-through hover:bg-transparent hover:text-disabled",
  today: "font-semibold text-primary",
  selected:
    "[&_button]:bg-primary [&_button]:text-inverse [&_button]:hover:bg-primary [&_button]:hover:text-inverse",
  range_middle: "[&_button]:bg-surface-muted [&_button]:text-primary",
  range_start: "[&_button]:bg-primary [&_button]:text-inverse",
  range_end: "[&_button]:bg-primary [&_button]:text-inverse",
};

const dayPickerComponents = {
  Chevron: (props: { orientation?: "up" | "down" | "left" | "right"; className?: string }) =>
    props.orientation === "left" ? (
      <ChevronLeft className="h-3.5 w-3.5" />
    ) : (
      <ChevronRight className="h-3.5 w-3.5" />
    ),
};

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRange(range?: DateRange) {
  if (!range?.from) return "";
  if (!range.to) return `${formatDate(range.from)} -`;
  return `${formatDate(range.from)} - ${formatDate(range.to)}`;
}

function stripTime(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
