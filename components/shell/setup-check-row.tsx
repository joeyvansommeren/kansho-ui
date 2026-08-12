"use client";

import * as React from "react";
import { Check, Minus, X } from "lucide-react";
import { Spinner } from "@/components/loaders/spinner";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// SetupCheckRow — one item in a setup / readiness checklist: a leading status
// glyph (pending / checking / ok / fail / skipped), a title + optional
// description, and a trailing action slot ("Re-check", "Install…", a Save
// button). Used by first-run assistants and environment doctors.
//
// Presentation only: the host owns the checking and the action. The status is
// exposed as data-status (for tests/styling) and as an sr-only word so the
// state change is announced without relying on color alone.
// ─────────────────────────────────────────────────────────────────────────────

export type SetupCheckStatus = "pending" | "checking" | "ok" | "fail" | "skipped";

export interface SetupCheckRowProps {
  status: SetupCheckStatus;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Trailing slot — a Button, a link, or nothing. */
  action?: React.ReactNode;
  className?: string;
}

const STATUS_WORD: Record<SetupCheckStatus, string> = {
  pending: "Pending",
  checking: "Checking",
  ok: "OK",
  fail: "Failed",
  skipped: "Skipped",
};

function StatusGlyph({ status }: { status: SetupCheckStatus }) {
  const base = "h-4 w-4";
  switch (status) {
    case "checking":
      return (
        <span className={cn(base, "grid place-items-center text-secondary")}>
          <Spinner size="md" />
        </span>
      );
    case "ok":
      return <Check className={cn(base, "text-success-strong")} strokeWidth={2.2} />;
    case "fail":
      return <X className={cn(base, "text-danger-fg")} strokeWidth={2.2} />;
    case "skipped":
      return <Minus className={cn(base, "text-tertiary")} strokeWidth={2} />;
    case "pending":
      return <span aria-hidden="true" className="block h-2 w-2 rounded-full bg-border-default" />;
  }
}

export function SetupCheckRow({ status, title, description, action, className }: SetupCheckRowProps) {
  return (
    <div
      data-status={status}
      className={cn(
        "flex items-start gap-3 rounded-lg border border-border-soft bg-surface px-3.5 py-3",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full",
          status === "ok" && "bg-success-soft",
          status === "fail" && "bg-danger-bg",
          (status === "pending" || status === "checking" || status === "skipped") && "bg-surface-muted",
        )}
      >
        <StatusGlyph status={status} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-medium text-primary">
          {/* The title keeps its own element so its text stays queryable/selectable
              without the announced status word concatenated into it. */}
          <span>{title}</span>
          <span aria-live="polite" className="sr-only">{` — ${STATUS_WORD[status]}`}</span>
        </div>
        {description ? <div className="mt-0.5 text-[12px] text-tertiary">{description}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
