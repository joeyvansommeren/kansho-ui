"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

// ─────────────────────────────────────────────────────────────────────────────
// AutomationTriggerRow — ONE trigger on an automation: a kind select (schedule /
// run finished / run failed) and, for schedules, a friendly builder (Every N
// minutes / Hourly / Daily / Weekly / Monthly) with a custom-cron escape hatch.
//
// The cron EXPRESSION is the single source of truth: every control is derived
// from it on render and every edit rebuilds it — the component holds no state,
// so a host can persist/restore the expression verbatim and the builder simply
// re-derives its shape. Expressions the builder can't represent fall back to
// the Custom (cron) mode, shown verbatim and never rewritten.
//
// This component does NOT validate cron legality — the host's backend owns
// that; the preview line falls back to "Custom schedule" for anything odd.
// ─────────────────────────────────────────────────────────────────────────────

export type AutomationTriggerValue =
  | { kind: "cron"; expression: string }
  | { kind: "run_finished" }
  | { kind: "run_failed" };

export interface AutomationTriggerRowProps {
  trigger: AutomationTriggerValue;
  onChange: (next: AutomationTriggerValue) => void;
  onRemove: () => void;
  disabled?: boolean;
  className?: string;
}

const KIND_LABELS: Record<AutomationTriggerValue["kind"], string> = {
  cron: "On a schedule",
  run_finished: "When a run finishes",
  run_failed: "When a run fails",
};

/** Switching kind resets to a sensible default for that kind. */
function defaultForKind(kind: AutomationTriggerValue["kind"]): AutomationTriggerValue {
  if (kind === "cron") return { kind: "cron", expression: "0 9 * * *" };
  return { kind };
}

// ── cron shape parsing ────────────────────────────────────────────────────────
// The builder understands exactly the shapes it can produce; anything else is
// "custom" and passes through untouched.

type ScheduleShape =
  | { freq: "minutes"; n: number }
  | { freq: "hourly"; minute: number }
  | { freq: "daily"; hour: number; minute: number }
  | { freq: "weekly"; days: number[]; hour: number; minute: number }
  | { freq: "monthly"; dom: number; hour: number; minute: number }
  | { freq: "custom" };

function num(field: string): number | null {
  return /^\d+$/.test(field) ? Number(field) : null;
}

/** Parse a day-of-week field into a sorted unique day list (7 → 0), or null. */
function parseDays(dow: string): number[] | null {
  if (dow === "1-5") return [1, 2, 3, 4, 5];
  const parts = dow.split(",").map(num);
  if (parts.some((p) => p === null || p < 0 || p > 7)) return null;
  const days = [...new Set(parts.map((p) => (p === 7 ? 0 : p!)))];
  return days.sort((a, b) => a - b);
}

/** Classify an expression into a builder shape; "custom" when unrepresentable. */
export function parseScheduleShape(expression: string): ScheduleShape {
  const fields = expression.trim().split(/\s+/);
  if (fields.length !== 5) return { freq: "custom" };
  const [minute, hour, dom, month, dow] = fields as [string, string, string, string, string];
  if (month !== "*") return { freq: "custom" };
  if (minute === "*" && hour === "*" && dom === "*" && dow === "*") return { freq: "minutes", n: 1 };

  const stepMatch = /^\*\/(\d+)$/.exec(minute);
  if (stepMatch && hour === "*" && dom === "*" && dow === "*") {
    const n = Number(stepMatch[1]);
    if (n >= 1 && n <= 59) return { freq: "minutes", n };
    return { freq: "custom" };
  }

  const m = num(minute);
  if (m === null || m > 59) return { freq: "custom" };
  if (hour === "*" && dom === "*" && dow === "*") return { freq: "hourly", minute: m };

  const h = num(hour);
  if (h === null || h > 23) return { freq: "custom" };
  if (dom === "*" && dow === "*") return { freq: "daily", hour: h, minute: m };

  if (dom === "*" && dow !== "*") {
    const days = parseDays(dow);
    if (days && days.length > 0) return { freq: "weekly", days, hour: h, minute: m };
    return { freq: "custom" };
  }

  if (dom !== "*" && dow === "*") {
    const d = num(dom);
    if (d !== null && d >= 1 && d <= 31) return { freq: "monthly", dom: d, hour: h, minute: m };
  }

  return { freq: "custom" };
}

/** Rebuild the expression for a builder shape (inverse of parseScheduleShape). */
export function buildCronExpression(shape: Exclude<ScheduleShape, { freq: "custom" }>): string {
  switch (shape.freq) {
    case "minutes":
      return `*/${shape.n} * * * *`;
    case "hourly":
      return `${shape.minute} * * * *`;
    case "daily":
      return `${shape.minute} ${shape.hour} * * *`;
    case "weekly":
      return `${shape.minute} ${shape.hour} * * ${[...shape.days].sort((a, b) => a - b).join(",")}`;
    case "monthly":
      return `${shape.minute} ${shape.hour} ${shape.dom} * *`;
  }
}

// ── human-readable preview ────────────────────────────────────────────────────

const DOW_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

function timeLabel(hour: number, minute: number): string {
  return `${pad(hour)}:${pad(minute)}`;
}

function daysLabel(days: number[]): string {
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d, i) => days[i] === d)) return "Weekdays";
  if (days.length === 2 && days[0] === 0 && days[1] === 6) return "Weekends";
  return days.map((d) => DOW_NAMES[d]).join(", ");
}

/** A short human-readable description of a cron expression ("Daily at 09:00",
 *  "Weekdays at 17:30"), falling back to "Custom schedule" — never throws. */
export function describeCronExpression(expression: string): string {
  const shape = parseScheduleShape(expression);
  switch (shape.freq) {
    case "minutes":
      return shape.n === 1 ? "Every minute" : `Every ${shape.n} minutes`;
    case "hourly":
      return `Hourly at :${pad(shape.minute)}`;
    case "daily":
      return `Daily at ${timeLabel(shape.hour, shape.minute)}`;
    case "weekly":
      return `${daysLabel(shape.days)} at ${timeLabel(shape.hour, shape.minute)}`;
    case "monthly":
      return `Monthly on day ${shape.dom} at ${timeLabel(shape.hour, shape.minute)}`;
    case "custom":
      return "Custom schedule";
  }
}

// ── the row ───────────────────────────────────────────────────────────────────

const FREQ_LABELS: Record<ScheduleShape["freq"], string> = {
  minutes: "Every N minutes",
  hourly: "Hourly",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  custom: "Custom (cron)",
};

const MINUTE_STEPS = [5, 10, 15, 20, 30, 45];

/** Default expression when the user switches frequency; carries the current
 *  time across daily/weekly/monthly so a chosen 17:30 survives the switch. */
function defaultForFreq(
  freq: Exclude<ScheduleShape["freq"], "custom">,
  prev: ScheduleShape,
): string {
  const hour = "hour" in prev ? prev.hour : 9;
  const minute = "minute" in prev && prev.freq !== "hourly" ? prev.minute : 0;
  switch (freq) {
    case "minutes":
      return "*/15 * * * *";
    case "hourly":
      return "0 * * * *";
    case "daily":
      return buildCronExpression({ freq: "daily", hour, minute });
    case "weekly":
      return buildCronExpression({ freq: "weekly", days: [1], hour, minute });
    case "monthly":
      return buildCronExpression({ freq: "monthly", dom: 1, hour, minute });
  }
}

const selectClass =
  "h-8 rounded-md border border-border-default bg-surface px-2 text-[13px] text-primary outline-none transition-[border-color,box-shadow] duration-150 hover:border-border-strong focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:border-border-soft disabled:bg-surface-muted disabled:text-disabled";

export function AutomationTriggerRow({
  trigger,
  onChange,
  onRemove,
  disabled = false,
  className,
}: AutomationTriggerRowProps) {
  const shape = trigger.kind === "cron" ? parseScheduleShape(trigger.expression) : null;

  // Presentation-mode only: "Custom (cron)" must stay open even while the typed
  // expression happens to parse as a friendly shape — otherwise the builder
  // would snap back mid-edit. The VALUE stays the expression alone.
  const [forceCustom, setForceCustom] = React.useState(false);
  const customMode = forceCustom || shape?.freq === "custom";

  const setExpression = (expression: string) => onChange({ kind: "cron", expression });
  const setShape = (next: Exclude<ScheduleShape, { freq: "custom" }>) =>
    setExpression(buildCronExpression(next));

  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-lg border border-border-soft bg-surface px-3 py-2.5",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Trigger kind"
            value={trigger.kind}
            disabled={disabled}
            onChange={(e) => {
              setForceCustom(false);
              onChange(defaultForKind(e.target.value as AutomationTriggerValue["kind"]));
            }}
            className={cn(selectClass, "max-w-[210px]")}
          >
            {(Object.keys(KIND_LABELS) as AutomationTriggerValue["kind"][]).map((kind) => (
              <option key={kind} value={kind}>
                {KIND_LABELS[kind]}
              </option>
            ))}
          </select>

          {trigger.kind === "cron" && shape && (
            <select
              aria-label="Frequency"
              value={customMode ? "custom" : shape.freq}
              disabled={disabled}
              onChange={(e) => {
                const freq = e.target.value as ScheduleShape["freq"];
                if (freq === "custom") {
                  // Open the escape hatch on the CURRENT expression, untouched.
                  setForceCustom(true);
                  return;
                }
                setForceCustom(false);
                setExpression(defaultForFreq(freq, shape));
              }}
              className={selectClass}
            >
              {(Object.keys(FREQ_LABELS) as ScheduleShape["freq"][]).map((freq) => (
                <option key={freq} value={freq}>
                  {FREQ_LABELS[freq]}
                </option>
              ))}
            </select>
          )}
        </div>

        {trigger.kind === "cron" && shape && (
          <>
            {!customMode && shape.freq === "minutes" && (
              <div className="flex items-center gap-2">
                <select
                  aria-label="Every"
                  value={shape.n}
                  disabled={disabled}
                  onChange={(e) => setShape({ freq: "minutes", n: Number(e.target.value) })}
                  className={selectClass}
                >
                  {(MINUTE_STEPS.includes(shape.n)
                    ? MINUTE_STEPS
                    : [shape.n, ...MINUTE_STEPS]
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n === 1 ? "1 minute" : `${n} minutes`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!customMode && shape.freq === "hourly" && (
              <label className="flex items-center gap-2 text-[13px] text-secondary">
                at minute
                <Input
                  aria-label="Minute"
                  type="number"
                  min={0}
                  max={59}
                  disabled={disabled}
                  value={shape.minute}
                  onChange={(e) => {
                    const v = e.target.valueAsNumber;
                    if (Number.isInteger(v))
                      setShape({ freq: "hourly", minute: Math.min(59, Math.max(0, v)) });
                  }}
                  className="h-8 w-16 tabular-nums"
                />
              </label>
            )}

            {!customMode &&
              (shape.freq === "daily" || shape.freq === "weekly" || shape.freq === "monthly") && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {shape.freq === "weekly" && (
                  <DayOfWeekPicker
                    days={shape.days}
                    disabled={disabled}
                    onChange={(days) => setShape({ ...shape, days })}
                  />
                )}
                {shape.freq === "monthly" && (
                  <label className="flex items-center gap-2 text-[13px] text-secondary">
                    on day
                    <Input
                      aria-label="Day of month"
                      type="number"
                      min={1}
                      max={31}
                      disabled={disabled}
                      value={shape.dom}
                      onChange={(e) => {
                        const v = e.target.valueAsNumber;
                        if (Number.isInteger(v))
                          setShape({ ...shape, dom: Math.min(31, Math.max(1, v)) });
                      }}
                      className="h-8 w-16 tabular-nums"
                    />
                  </label>
                )}
                <label className="flex items-center gap-2 text-[13px] text-secondary">
                  at
                  <Input
                    aria-label="Time"
                    type="time"
                    disabled={disabled}
                    value={timeLabel(shape.hour, shape.minute)}
                    onChange={(e) => {
                      const [h, m] = e.target.value.split(":").map(Number);
                      if (Number.isInteger(h) && Number.isInteger(m))
                        setShape({ ...shape, hour: h!, minute: m! });
                    }}
                    className="h-8 w-[110px] tabular-nums"
                  />
                </label>
              </div>
            )}

            {customMode && (
              <Input
                aria-label="Cron expression"
                value={trigger.expression}
                disabled={disabled}
                onChange={(e) => setExpression(e.target.value)}
                placeholder="0 9 * * 1"
                spellCheck={false}
                className="h-8 max-w-[220px] font-mono"
              />
            )}

            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span
                className={cn(
                  "text-[12px]",
                  describeCronExpression(trigger.expression) === "Custom schedule"
                    ? "text-tertiary"
                    : "text-secondary",
                )}
              >
                {describeCronExpression(trigger.expression)}
              </span>
              {!customMode && (
                <code className="font-mono text-[11px] text-tertiary">{trigger.expression}</code>
              )}
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        aria-label="Remove trigger"
        disabled={disabled}
        onClick={onRemove}
        className="relative grid h-8 w-8 shrink-0 place-items-center rounded-md text-tertiary outline-none transition-colors hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:text-disabled before:absolute before:-inset-1 before:content-['']"
      >
        <X className="h-4 w-4" strokeWidth={1.8} />
      </button>
    </div>
  );
}

// ── day-of-week pills ─────────────────────────────────────────────────────────

/** Monday-first display order; values are cron day numbers (0 = Sunday). */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"];

function DayOfWeekPicker({
  days,
  disabled,
  onChange,
}: {
  days: number[];
  disabled: boolean;
  onChange: (days: number[]) => void;
}) {
  const toggle = (day: number) => {
    const active = days.includes(day);
    // A weekly schedule needs at least one day — the last pill can't turn off.
    if (active && days.length === 1) return;
    onChange(active ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b));
  };

  return (
    <div role="group" aria-label="Days of week" className="flex items-center gap-1">
      {WEEK_ORDER.map((day) => {
        const active = days.includes(day);
        return (
          <button
            key={day}
            type="button"
            aria-label={DOW_NAMES[day]}
            aria-pressed={active}
            disabled={disabled}
            onClick={() => toggle(day)}
            className={cn(
              "grid h-8 w-8 place-items-center rounded-md text-[12px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed",
              active
                ? "bg-accent text-inverse"
                : "bg-surface-muted text-secondary hover:text-primary",
            )}
          >
            {DAY_INITIALS[day]}
          </button>
        );
      })}
    </div>
  );
}
