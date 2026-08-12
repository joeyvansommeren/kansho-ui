"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, Check, CornerDownLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface QuestionOption {
  value: string;
  label: string;
  description?: string;
}

export type QuestionAnswer =
  | { type: "option"; value: string }
  | { type: "other"; text: string }
  | { type: "options"; values: string[]; otherText?: string };

export interface QuestionOptionsCardProps {
  question: string;
  options: QuestionOption[];
  /** Multi-select: rows toggle as checkboxes and the card waits for an explicit
   *  Next (no auto-advance). Default is single-select. */
  multiple?: boolean;
  /** Renders a numbered "Other" row that becomes / reveals an inline text field. */
  allowOther?: boolean;
  otherLabel?: string;
  otherPlaceholder?: string;
  /** Progress marker. `fraction` → "1/4" pill; `verbose` → "Question 1 of 4". */
  progress?: { current: number; total: number; format?: "fraction" | "verbose" };
  onSubmit?: (answer: QuestionAnswer) => void;
  onSkip?: () => void;
  /** When provided, shows a "← Back" affordance (multi-step). */
  onBack?: () => void;
  /** When provided, shows a close ×. */
  onClose?: () => void;
  className?: string;
}

// press-feedback restates the full transition set: the Button base's
// `transition-colors` sorts later in the compiled CSS and would otherwise
// clobber the transition-property (dropping `transform`, so the press would
// snap). Tailwind's `ease-out` is the same curve as --kit-ease-out.
const PRESS_BUTTON =
  "press-feedback transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out";

/** Grows a textarea to fit its content, starting from a single line. */
function autoGrow(el: HTMLTextAreaElement) {
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * A clarifying-question surface the assistant uses when it needs the user to
 * choose — numbered, keyboard-first rows. Both modes commit explicitly: a click
 * or number key selects, and Next / Enter commits (a misclick is never a
 * committed answer). "Other" turns into an inline, auto-growing text field.
 * Pair with QuestionWizard for multi-step.
 */
export function QuestionOptionsCard({
  question,
  options,
  multiple = false,
  allowOther = false,
  otherLabel = "Other",
  otherPlaceholder = "Type your own answer here",
  progress,
  onSubmit,
  onSkip,
  onBack,
  onClose,
  className,
}: QuestionOptionsCardProps) {
  const otherIndex = allowOther ? options.length : -1;
  const rowCount = options.length + (allowOther ? 1 : 0);

  // `selectedIndex` is the active / roving row (both modes). `checked` holds the
  // multi-select set (multi mode only).
  const [selectedIndex, setSelectedIndex] = React.useState(-1);
  const [checked, setChecked] = React.useState<Set<number>>(() => new Set());
  const [otherText, setOtherText] = React.useState("");

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const rowRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const isRowSelected = (index: number) =>
    multiple ? checked.has(index) : selectedIndex === index;
  const showOtherEditor =
    allowOther &&
    (multiple ? checked.has(otherIndex) : selectedIndex === otherIndex);

  const canSubmit = multiple
    ? [...checked].some((i) => i !== otherIndex) ||
      (checked.has(otherIndex) && otherText.trim() !== "")
    : selectedIndex >= 0 &&
      !(selectedIndex === otherIndex && otherText.trim() === "");

  const submit = React.useCallback(() => {
    if (multiple) {
      const values = options
        .filter((_, i) => checked.has(i))
        .map((o) => o.value);
      const otherChecked = allowOther && checked.has(otherIndex);
      const text = otherText.trim();
      if (values.length === 0 && !(otherChecked && text)) return;
      onSubmit?.({
        type: "options",
        values,
        otherText: otherChecked && text ? text : undefined,
      });
      return;
    }
    if (selectedIndex < 0) return;
    if (selectedIndex === otherIndex) {
      const text = otherText.trim();
      if (!text) return;
      onSubmit?.({ type: "other", text });
      return;
    }
    onSubmit?.({ type: "option", value: options[selectedIndex].value });
  }, [
    multiple,
    options,
    checked,
    allowOther,
    otherIndex,
    otherText,
    onSubmit,
    selectedIndex,
  ]);

  const toggleChecked = React.useCallback((index: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }, []);

  // A deliberate pick — click or number key. Both modes only *select*; the
  // commit is an explicit Next / Enter, so a misclick is never a committed
  // answer.
  const pickRow = React.useCallback(
    (index: number) => {
      setSelectedIndex(index);
      if (multiple) {
        // Toggle membership; multi waits for Next.
        toggleChecked(index);
        if (index !== otherIndex) rowRefs.current[index]?.focus();
        return;
      }
      if (index === otherIndex) return; // reveal + focus via the effect
      setOtherText("");
      rowRefs.current[index]?.focus();
    },
    [multiple, toggleChecked, otherIndex],
  );

  // Arrow navigation moves the active row without committing or toggling.
  const moveSelection = React.useCallback(
    (index: number) => {
      setSelectedIndex(index);
      if (index !== otherIndex) rowRefs.current[index]?.focus();
    },
    [otherIndex],
  );

  // Focus + size the inline "Other" field whenever it appears.
  React.useEffect(() => {
    if (!showOtherEditor) return;
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    autoGrow(el);
    const end = el.value.length;
    el.setSelectionRange(end, end);
  }, [showOtherEditor]);

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // The inline "Other" field owns its own typing + keys (see below).
    if ((event.target as HTMLElement).tagName === "TEXTAREA") return;

    if (event.key >= "1" && event.key <= "9") {
      const index = Number(event.key) - 1;
      if (index < rowCount) {
        event.preventDefault();
        pickRow(index);
      }
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const base = selectedIndex < 0 ? (delta > 0 ? -1 : rowCount) : selectedIndex;
      const next = Math.min(rowCount - 1, Math.max(0, base + delta));
      moveSelection(next);
      return;
    }
    if (multiple && event.key === " ") {
      event.preventDefault();
      if (selectedIndex >= 0) pickRow(selectedIndex);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (!multiple && selectedIndex === otherIndex && otherText.trim() === "") {
        textareaRef.current?.focus();
        return;
      }
      submit();
      return;
    }
    if (event.key === "Escape") {
      onClose?.();
    }
  };

  const handleTextareaKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      submit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose?.();
    }
  };

  const fraction = progress?.format !== "verbose";
  const rowRole = multiple ? "checkbox" : "radio";

  // One textarea element, reused by whichever "Other" layout is showing.
  const otherTextarea = (
    <textarea
      ref={textareaRef}
      rows={1}
      aria-label={otherLabel}
      placeholder={otherPlaceholder}
      value={otherText}
      onChange={(event) => {
        setOtherText(event.target.value);
        autoGrow(event.target);
      }}
      onKeyDown={handleTextareaKeyDown}
      className="min-w-0 flex-1 resize-none overflow-hidden bg-transparent text-[13px] leading-[20px] text-primary outline-none placeholder:text-tertiary"
    />
  );

  return (
    <section
      className={cn(
        "rounded-xl border border-border-default bg-surface p-4 shadow-card",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          {progress && !fraction && (
            <p className="text-[12px] text-tertiary">
              Question {progress.current} of {progress.total}
            </p>
          )}
          <div className="flex items-center gap-2">
            {progress && fraction && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-surface-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-tertiary">
                {progress.current}/{progress.total}
              </span>
            )}
            <h3 className="text-balance text-[15px] font-semibold leading-snug text-primary">
              {question}
            </h3>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="relative -mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-tertiary outline-none transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Options */}
      <div
        role={multiple ? "group" : "radiogroup"}
        aria-label={question}
        onKeyDown={handleListKeyDown}
        className="mt-3 flex flex-col gap-0.5"
      >
        {options.map((option, index) => {
          const selected = isRowSelected(index);
          return (
            <button
              key={option.value}
              ref={(el) => {
                rowRefs.current[index] = el;
              }}
              type="button"
              role={rowRole}
              aria-checked={selected}
              tabIndex={
                selectedIndex === index || (selectedIndex < 0 && index === 0)
                  ? 0
                  : -1
              }
              onClick={() => pickRow(index)}
              className={cn(
                // Colour-only feedback; selection binds the semantic accent-soft
                // fill (2026-07-05) and holds it through hover.
                "flex items-start gap-3 rounded-lg px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
                selected ? "bg-accent-soft" : "hover:bg-surface-hover",
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-primary">
                  {option.label}
                </span>
                {option.description && (
                  <span className="mt-0.5 block text-[12px] leading-[17px] text-tertiary">
                    {option.description}
                  </span>
                )}
              </span>
              <RowAffordance selected={selected} number={index + 1} multi={multiple} />
            </button>
          );
        })}

        {allowOther && (
          <>
            {/* Single-select + chosen → the row IS the field. Otherwise a normal
                / checkbox row (multi keeps the row so it can be unchecked). */}
            {!multiple && showOtherEditor ? (
              // §15 input focus: a transparent resting border so the accent
              // border + ring can land without a layout shift.
              <div className="flex items-end gap-3 rounded-lg border border-transparent bg-surface-muted px-3 py-2.5 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/50">
                {otherTextarea}
                <button
                  type="button"
                  onClick={submit}
                  disabled={otherText.trim() === ""}
                  aria-label="Submit"
                  className="press-feedback relative grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-inverse outline-none before:absolute before:-inset-2 before:content-[''] hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-40"
                >
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </div>
            ) : (
              <button
                ref={(el) => {
                  rowRefs.current[otherIndex] = el;
                }}
                type="button"
                role={rowRole}
                aria-checked={isRowSelected(otherIndex)}
                tabIndex={
                  selectedIndex === otherIndex ||
                  (options.length === 0 && selectedIndex < 0)
                    ? 0
                    : -1
                }
                onClick={() => pickRow(otherIndex)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
                  isRowSelected(otherIndex)
                    ? "bg-accent-soft"
                    : "hover:bg-surface-hover",
                )}
              >
                <span className="min-w-0 flex-1 text-[13px] font-medium text-primary">
                  {otherLabel}
                </span>
                <RowAffordance
                  selected={isRowSelected(otherIndex)}
                  number={otherIndex + 1}
                  multi={multiple}
                />
              </button>
            )}

            {/* Multi-select: the field sits just below the checked "Other" row. */}
            {multiple && showOtherEditor && (
              <div className="flex rounded-lg border border-transparent bg-surface-muted px-3 py-2.5 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/50">
                {otherTextarea}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between">
        <div>
          {onBack && (
            <Button
              variant="ghost"
              size="sm"
              className={PRESS_BUTTON}
              onClick={onBack}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onSkip && (
            <Button
              variant="ghost"
              size="sm"
              className={PRESS_BUTTON}
              onClick={onSkip}
            >
              Skip
            </Button>
          )}
          <Button
            variant="primary"
            size="sm"
            className={PRESS_BUTTON}
            onClick={submit}
            disabled={!canSubmit}
          >
            Next
            <CornerDownLeft className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </section>
  );
}

/** The right-rail affordance. Single: number badge → arrow circle when selected.
 *  Multi: number badge → filled check. Both states share one 20px box and
 *  cross-fade via the sanctioned icon-swap pattern (§16) — a genuine
 *  state-change swap, both layers stay in the DOM. */
function RowAffordance({
  selected,
  number,
  multi,
}: {
  selected: boolean;
  number: number;
  multi?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className="relative grid h-5 w-5 shrink-0 place-items-center self-center"
    >
      <span
        className={cn(
          "icon-swap-state absolute inset-0 grid place-items-center rounded border border-border-soft text-[11px] tabular-nums text-tertiary",
          selected ? "icon-swap-inactive" : "icon-swap-active",
        )}
      >
        {number}
      </span>
      <span
        className={cn(
          "icon-swap-state absolute inset-0 grid place-items-center bg-primary text-inverse",
          multi ? "rounded-md" : "rounded-full",
          selected ? "icon-swap-active" : "icon-swap-inactive",
        )}
      >
        {multi ? (
          <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
        ) : (
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        )}
      </span>
    </span>
  );
}

// ---------------------------------------------------------------------------

export interface WizardStep
  extends Omit<
    QuestionOptionsCardProps,
    "progress" | "onSubmit" | "onSkip" | "onBack" | "onClose" | "className"
  > {
  id: string;
}

export type WizardAnswer = QuestionAnswer | { type: "skipped" };

export interface QuestionWizardProps {
  steps: WizardStep[];
  progressFormat?: "fraction" | "verbose";
  onComplete?: (answers: Record<string, WizardAnswer>) => void;
  onClose?: () => void;
  className?: string;
}

/** Drives several QuestionOptionsCards in sequence, with Back / Skip / Next,
 *  then settles on a completion card summarising every answer. */
export function QuestionWizard({
  steps,
  progressFormat = "fraction",
  onComplete,
  onClose,
  className,
}: QuestionWizardProps) {
  const [stepIndex, setStepIndex] = React.useState(0);
  const [completed, setCompleted] =
    React.useState<Record<string, WizardAnswer> | null>(null);
  const answersRef = React.useRef<Record<string, WizardAnswer>>({});

  const step = steps[stepIndex];

  const advance = (answer: WizardAnswer) => {
    const next = { ...answersRef.current, [step.id]: answer };
    answersRef.current = next;
    if (stepIndex >= steps.length - 1) {
      setCompleted(next);
      onComplete?.(next);
    } else {
      setStepIndex(stepIndex + 1);
    }
  };

  // Each step remounts (key), so the swap re-runs a 200ms ease-swap fade —
  // outgoing content unmounts, hence enter-only. Collapses under reduced motion.
  const stepEnter =
    "animate-in fade-in-0 duration-200 ease-swap motion-reduce:animate-none";

  if (completed) {
    return (
      <WizardComplete
        steps={steps}
        answers={completed}
        className={cn(stepEnter, className)}
      />
    );
  }

  return (
    <QuestionOptionsCard
      key={step.id}
      {...step}
      progress={{
        current: stepIndex + 1,
        total: steps.length,
        format: progressFormat,
      }}
      onSubmit={(answer) => advance(answer)}
      onSkip={() => advance({ type: "skipped" })}
      onBack={stepIndex > 0 ? () => setStepIndex(stepIndex - 1) : undefined}
      onClose={onClose}
      className={cn(stepEnter, className)}
    />
  );
}

/** Renders an answer as a readable label for the completion summary. */
function summariseAnswer(step: WizardStep, answer: WizardAnswer | undefined) {
  if (!answer || answer.type === "skipped") return "Skipped";
  const labelOf = (value: string) =>
    step.options.find((o) => o.value === value)?.label ?? value;
  if (answer.type === "other") return answer.text;
  if (answer.type === "options") {
    return [
      ...answer.values.map(labelOf),
      ...(answer.otherText ? [answer.otherText] : []),
    ].join(", ");
  }
  return labelOf(answer.value);
}

/**
 * The wizard's final state: a static completion card summarising the answers.
 * The exit animation (fading / scaling away after a beat) is wired in a later
 * pass — this card is structured so it drops in without restructuring.
 */
function WizardComplete({
  steps,
  answers,
  className,
}: {
  steps: WizardStep[];
  answers: Record<string, WizardAnswer>;
  className?: string;
}) {
  return (
    <section
      role="status"
      className={cn(
        "rounded-xl border border-border-default bg-surface p-4 shadow-card",
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-success-soft text-success-strong">
          <Check className="h-4 w-4" strokeWidth={2.4} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold leading-snug text-primary">
            All set
          </h3>
          <p className="text-[12px] text-tertiary">
            Thanks — that&apos;s everything.
          </p>
        </div>
      </div>

      <dl className="mt-3 space-y-2 border-t border-border-soft pt-3">
        {steps.map((step) => {
          const answer = answers[step.id];
          const skipped = !answer || answer.type === "skipped";
          return (
            <div key={step.id}>
              <dt className="text-[12px] leading-[16px] text-tertiary">
                {step.question}
              </dt>
              <dd
                className={cn(
                  "text-[13px] font-medium",
                  skipped ? "italic text-tertiary" : "text-primary",
                )}
              >
                {summariseAnswer(step, answer)}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
