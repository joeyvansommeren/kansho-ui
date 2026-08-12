"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { type FieldStatus, fieldRing } from "./field";

export interface NumberStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  status?: FieldStatus;
  size?: "sm" | "md";
  /** Threaded down by Field so the label and status message connect to the input. */
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-label"?: string;
  className?: string;
}

export function NumberStepper({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  unit,
  status = "default",
  size = "md",
  id,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  className,
}: NumberStepperProps) {
  const [draftState, setDraftState] = React.useState({
    value,
    draft: String(value),
  });
  const draft = draftState.value === value ? draftState.draft : String(value);

  function nudge(delta: number) {
    const next = Math.min(max, Math.max(min, value + delta));
    if (next !== value) onChange(next);
  }

  function commit(raw: string) {
    setDraftState({ value, draft: raw });
    if (raw.trim() === "") return;

    const next = Number(raw);
    if (!Number.isNaN(next)) {
      onChange(Math.min(max, Math.max(min, next)));
    }
  }

  return (
    <div
      className={cn(
        "inline-grid items-center overflow-hidden rounded-md border bg-surface transition-[border-color,box-shadow] duration-150 focus-within:ring-2",
        fieldRing(status),
        unit
          ? "grid-cols-[32px_minmax(48px,72px)_auto_32px]"
          : "grid-cols-[32px_minmax(48px,72px)_32px]",
        size === "sm" ? "h-7 text-[12px]" : "h-8 text-[13px]",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrement"
        onClick={() => nudge(-step)}
        disabled={value <= min}
        // Inset ring: the wrapper is overflow-hidden, so an outer ring would clip.
        className="inline-grid h-full place-items-center text-tertiary outline-none press-feedback hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:text-disabled"
      >
        <Minus className="h-3 w-3" strokeWidth={2} />
      </button>
      <input
        id={id}
        type="number"
        min={Number.isFinite(min) ? min : undefined}
        max={Number.isFinite(max) ? max : undefined}
        step={step}
        aria-describedby={describedBy}
        aria-invalid={ariaInvalid}
        aria-label={ariaLabel}
        value={draft}
        onChange={(e) => commit(e.target.value)}
        onBlur={() => {
          if (draft.trim() === "") {
            setDraftState({ value, draft: String(value) });
          }
        }}
        className="h-full min-w-0 bg-transparent px-1 text-center font-mono tabular-nums text-primary outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      {unit && (
        <span className="flex h-full items-center border-l border-border-soft px-2 text-tertiary">
          {unit}
        </span>
      )}
      <button
        type="button"
        aria-label="Increment"
        onClick={() => nudge(step)}
        disabled={value >= max}
        className="inline-grid h-full place-items-center text-tertiary outline-none press-feedback hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:text-disabled"
      >
        <Plus className="h-3 w-3" strokeWidth={2} />
      </button>
    </div>
  );
}
