"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ApprovalCardBaseProps {
  className?: string;
  headerIcon?: React.ReactNode;
  header: React.ReactNode;
  summary?: React.ReactNode;
  details?: React.ReactNode;
  footer?: React.ReactNode;
}

export function ApprovalCardBase({
  className,
  headerIcon,
  header,
  summary,
  details,
  footer,
}: ApprovalCardBaseProps) {
  return (
    <article
      className={cn(
        "rounded-lg bg-surface p-4 shadow-card",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        {headerIcon && <span className="shrink-0">{headerIcon}</span>}
        <div className="min-w-0 flex-1">
          {header}
          {summary && (
            <div className="mt-1 text-pretty text-[12px] leading-[18px] text-secondary">{summary}</div>
          )}
        </div>
      </div>
      {details}
      {footer}
    </article>
  );
}

