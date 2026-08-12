import * as React from "react";
import { cn } from "@/lib/utils";

export interface SettingsSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
}

export function SettingsSection({
  title,
  description,
  children,
  trailing,
  className,
}: SettingsSectionProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-4 border-b border-border-soft px-4 py-3">
        <div className="min-w-0">
          <h3 className="text-balance text-[13px] font-semibold text-primary">{title}</h3>
          {description && (
            <p className="mt-0.5 max-w-[64ch] text-pretty text-[12px] text-secondary">
              {description}
            </p>
          )}
        </div>
        {trailing && <div className="shrink-0">{trailing}</div>}
      </header>
      <div className="divide-y divide-border-soft">{children}</div>
    </section>
  );
}

export interface SettingsRowProps {
  label: string;
  description?: string;
  control: React.ReactNode;
  badge?: React.ReactNode;
  hint?: string;
  status?: "default" | "warning" | "danger";
  className?: string;
}

export function SettingsRow({
  label,
  description,
  control,
  badge,
  hint,
  status = "default",
  className,
}: SettingsRowProps) {
  // Single-line rows centre the control against the label; rows with a
  // description or hint pin it to the top so it tracks the label line.
  const singleLine = !description && !hint;
  return (
    <div
      className={cn(
        "flex justify-between gap-6 px-4 py-3",
        singleLine ? "items-center" : "items-start",
        status === "warning" && "bg-warning-bg",
        status === "danger" && "bg-danger-bg",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-primary">{label}</span>
          {badge}
        </div>
        {description && (
          <p className="mt-0.5 max-w-[64ch] text-pretty text-[12px] text-secondary">
            {description}
          </p>
        )}
        {hint && (
          <p
            className={cn(
              "mt-1 text-pretty text-[11px]",
              status === "danger" ? "text-danger-strong" : "text-tertiary",
            )}
          >
            {hint}
          </p>
        )}
      </div>
      <div className={cn("shrink-0", !singleLine && "pt-0.5")}>{control}</div>
    </div>
  );
}
