import * as React from "react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/tag";

export interface RoleInstruction {
  role: string;
  goal: string;
  /** Backstory / system instruction. */
  instruction: string;
  model: string;
  /** 0..2 sampling temperature. */
  temperature: number;
  toolset: string[];
}

export interface RoleInstructionEditorProps {
  value: RoleInstruction;
  className?: string;
}

/**
 * The role + instruction sheet for one agent: who it is, what it is trying to
 * do, the system instruction, and its model parameters. Presentational —
 * shown read-only here; wire inputs in product. Fields echo the Field idiom.
 */
export function RoleInstructionEditor({ value, className }: RoleInstructionEditorProps) {
  return (
    <form
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-border-soft bg-surface p-4",
        className,
      )}
    >
      <FieldRow label="Role">
        <ReadField value={value.role} />
      </FieldRow>

      <FieldRow label="Goal" hint="What this agent is responsible for delivering">
        <ReadField value={value.goal} />
      </FieldRow>

      <FieldRow label="System instruction" hint="Backstory and operating rules">
        <p className="rounded-md border border-border-soft bg-surface-hover px-2.5 py-2 text-pretty text-[12px] leading-[18px] text-secondary">
          {value.instruction}
        </p>
      </FieldRow>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldRow label="Model">
          <ReadField value={value.model} mono />
        </FieldRow>
        <FieldRow label="Temperature" hint={<span className="tabular-nums">{value.temperature.toFixed(1)} / 2.0</span>}>
          <span className="relative block h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-accent transition-[width] duration-200 ease-out"
              style={{ width: `${Math.min(100, (value.temperature / 2) * 100)}%` }}
            />
          </span>
        </FieldRow>
      </div>

      <FieldRow label="Toolset">
        <div className="flex flex-wrap gap-1.5">
          {value.toolset.map((t) => (
            <Tag key={t} tone="accent">
              {t}
            </Tag>
          ))}
        </div>
      </FieldRow>
    </form>
  );
}

function FieldRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium text-primary">{label}</span>
        {hint && <span className="text-[10px] text-tertiary">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function ReadField({ value, mono = false }: { value: string; mono?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-md border border-border-soft bg-surface-hover px-2.5 py-1.5 text-[12px] text-primary",
        mono && "font-mono text-[11px]",
      )}
    >
      {value}
    </div>
  );
}
