"use client";

import * as React from "react";
import { Check, ChevronRight, Copy, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import type { ToolStatus } from "@/components/agent/status-pill";
import { formatDurationShort } from "@/lib/format-duration";

export type TestStatus = "pass" | "fail" | "skip";

export interface TestCase {
  name: string;
  status: TestStatus;
  /** Duration in ms. */
  duration?: number;
  /** Failure message / stack — only rendered when status === "fail". */
  failureDetail?: string;
  /** Nested describe path, e.g. "AuthService > login". */
  suite?: string;
}

export interface TestResultCardProps {
  /** Suite / file name displayed in the header. */
  suiteName: string;
  tests: TestCase[];
  /** Total duration in ms. */
  duration?: number;
  /**
   * When set, a "Re-run" action renders in the header (re-runs the whole suite)
   * and inside each failure detail (re-runs just that test, passing its name).
   */
  onRerun?: (testName?: string) => void;
  className?: string;
}

/** A quiet recovery action — accent text with a leading icon, no fill.
 * When `swapIcon` is given, the two icons cross-fade via the kit's
 * sanctioned icon-swap (§7 / design.md §16) instead of hard-cutting. */
function RecoveryAction({
  icon: Icon,
  swapIcon: SwapIcon,
  swapped = false,
  label,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  swapIcon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  swapped?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-sm text-[11px] font-medium text-accent-strong outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      {SwapIcon ? (
        <span className="relative inline-grid h-3 w-3 place-items-center">
          <span
            className={cn(
              "absolute inset-0 grid place-items-center icon-swap-state",
              swapped ? "icon-swap-inactive" : "icon-swap-active",
            )}
          >
            <Icon className="h-3 w-3" strokeWidth={1.8} />
          </span>
          <span
            className={cn(
              "absolute inset-0 grid place-items-center icon-swap-state",
              swapped ? "icon-swap-active" : "icon-swap-inactive",
            )}
          >
            <SwapIcon className="h-3 w-3 text-success-strong" strokeWidth={2.4} />
          </span>
        </span>
      ) : (
        <Icon className="h-3 w-3" strokeWidth={1.8} />
      )}
      {label}
    </button>
  );
}

const TEST_STATUS_MAP: Record<TestStatus, ToolStatus> = {
  pass: "success",
  fail: "error",
  skip: "skipped",
};

const TEST_STATUS_LABEL: Record<TestStatus, string> = {
  pass: "Pass",
  fail: "Fail",
  skip: "Skip",
};

function TestRow({
  test,
  onRerun,
}: {
  test: TestCase;
  onRerun?: (testName?: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const hasFail = test.status === "fail" && !!test.failureDetail;
  const detailId = React.useId();
  const toggle = React.useCallback(() => setOpen((v) => !v), []);

  const copyDetail = React.useCallback(() => {
    if (!test.failureDetail) return;
    navigator.clipboard?.writeText(test.failureDetail);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }, [test.failureDetail]);

  return (
    <li>
      <div
        className={cn(
          "flex items-center gap-2 rounded-md px-2 py-1 text-[12px] outline-none transition-colors",
          hasFail && "cursor-pointer hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
          // Failure tint binds the alpha-encoded danger-bg token — never
          // opaque-token + opacity utility (design.md, ratified 2026-06-02).
          test.status === "fail" && "bg-danger-bg",
        )}
        onClick={hasFail ? toggle : undefined}
        role={hasFail ? "button" : undefined}
        tabIndex={hasFail ? 0 : undefined}
        aria-expanded={hasFail ? open : undefined}
        aria-controls={hasFail ? detailId : undefined}
        onKeyDown={
          hasFail
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  if (e.target !== e.currentTarget) return;
                  e.preventDefault();
                  toggle();
                }
              }
            : undefined
        }
      >
        {hasFail ? (
          <ChevronRight
            className={cn(
              "h-3 w-3 shrink-0 text-tertiary transition-transform duration-200 ease-in-out-strong",
              open && "rotate-90",
            )}
            strokeWidth={2}
          />
        ) : (
          <span className="h-3 w-3 shrink-0" />
        )}

        <span className="flex-1 truncate text-secondary">
          {test.suite && (
            <span className="text-tertiary">{test.suite} › </span>
          )}
          {test.name}
        </span>

        {test.duration !== undefined && (
          <span className="shrink-0 font-mono text-[10px] text-tertiary tabular-nums">
            {formatDurationShort(test.duration)}
          </span>
        )}

        <StatusPill
          status={TEST_STATUS_MAP[test.status]}
          label={TEST_STATUS_LABEL[test.status]}
        />
      </div>

      {open && test.failureDetail && (
        <section
          id={detailId}
          aria-label={`Failure detail for ${test.name}`}
          // Collapse unmounts the detail, so the reveal is enter-only — a 4px
          // rise + fade; reduced motion neutralises it globally. The danger-bg
          // tint alone carries the tone; no accent side-border needed.
          className="animate-enter-up mx-2 mb-1 rounded-md bg-danger-bg px-3 py-2"
        >
          <pre className="whitespace-pre-wrap break-all font-mono text-[11px] leading-[17px] text-danger-strong">
            {test.failureDetail}
          </pre>
          {/* Recovery in place: re-run just this test, or copy its stack to
              paste into an issue. Copy confirms with a brief tick. */}
          <div className="mt-2 flex items-center gap-3">
            {onRerun && (
              <RecoveryAction
                icon={RotateCcw}
                label="Re-run"
                onClick={() => onRerun(test.name)}
              />
            )}
            <RecoveryAction
              icon={Copy}
              swapIcon={Check}
              swapped={copied}
              label={copied ? "Copied" : "Copy"}
              onClick={copyDetail}
            />
          </div>
        </section>
      )}
    </li>
  );
}

export function TestResultCard({ suiteName, tests, duration, onRerun, className }: TestResultCardProps) {
  const passed = tests.filter((t) => t.status === "pass").length;
  const failed = tests.filter((t) => t.status === "fail").length;
  const skipped = tests.filter((t) => t.status === "skip").length;
  const allPassed = failed === 0;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      {/* header */}
      <div
        className={cn(
          "flex items-center gap-2 border-b border-border-soft px-3 py-2",
          // Outcome tints bind alpha-encoded tokens (success-soft / danger-bg).
          allPassed ? "bg-success-soft" : "bg-danger-bg",
        )}
      >
        <span className="flex-1 truncate font-mono text-[12px] font-medium text-primary">
          {suiteName}
        </span>
        <span className="text-[11px] tabular-nums text-success-strong">{passed} passed</span>
        {failed > 0 && (
          <span className="text-[11px] tabular-nums text-danger-strong">{failed} failed</span>
        )}
        {skipped > 0 && (
          <span className="text-[11px] tabular-nums text-tertiary">{skipped} skipped</span>
        )}
        {duration !== undefined && (
          <span className="font-mono text-[10px] text-tertiary tabular-nums">
            {formatDurationShort(duration)}
          </span>
        )}
        {onRerun && (
          <RecoveryAction icon={RotateCcw} label="Re-run" onClick={() => onRerun()} />
        )}
      </div>

      {/* test list */}
      <ul className="flex flex-col gap-0.5 p-1.5">
        {tests.map((t) => (
          <TestRow key={t.name} test={t} onRerun={onRerun} />
        ))}
      </ul>
    </div>
  );
}
