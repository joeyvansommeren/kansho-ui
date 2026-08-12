import * as React from "react";
import { Check, CircleSlash, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
export type CapabilityLevel = "available" | "limited" | "missing";

/**
 * Missing is a neutral capability gap, not an error — it renders grey so red
 * stays reserved for genuine failure states.
 */
const CELL_META: Record<
  CapabilityLevel,
  { Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; toneClass: string; label: string }
> = {
  available: { Icon: Check, toneClass: "text-success-strong", label: "Available" },
  limited: { Icon: Minus, toneClass: "text-warning-fg", label: "Limited" },
  missing: { Icon: CircleSlash, toneClass: "text-icon-disabled", label: "Missing" },
};

export interface CapabilityMatrixRow {
  id: string;
  agent: string;
  /** Keyed by column id. Omitted cells render as missing. */
  cells: Record<string, CapabilityLevel>;
}

export interface CapabilityMatrixColumn {
  id: string;
  label: string;
}

export interface AgentCapabilityMatrixProps {
  columns: CapabilityMatrixColumn[];
  rows: CapabilityMatrixRow[];
  /** Hide the built-in footer key when the surrounding page provides its own legend. */
  showKey?: boolean;
  className?: string;
}

/**
 * Agents down the rows, tools / modalities / permissions across the columns,
 * each cell showing available / limited / missing. A quiet read-at-a-glance
 * grid for comparing what a fleet can and cannot do.
 */
export function AgentCapabilityMatrix({
  columns,
  rows,
  showKey = true,
  className,
}: AgentCapabilityMatrixProps) {
  return (
    <div className={cn("rounded-xl border border-border-soft bg-surface", className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border-soft">
            <th className="sticky left-0 z-10 bg-surface px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.04em] text-tertiary">
              Agent
            </th>
            {columns.map((col) => (
              <th
                key={col.id}
                className="px-3 py-2.5 text-center text-[11px] font-medium uppercase tracking-[0.04em] text-tertiary"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-border-soft last:border-b-0">
              <th
                scope="row"
                className="sticky left-0 z-10 bg-surface px-4 py-2.5 text-left text-[13px] font-medium text-primary"
              >
                {row.agent}
              </th>
              {columns.map((col) => {
                const level = row.cells[col.id] ?? "missing";
                const meta = CELL_META[level];
                const Icon = meta.Icon;
                return (
                  <td key={col.id} className="px-3 py-2.5 text-center">
                    <span className="inline-grid place-items-center" title={meta.label}>
                      <Icon className={cn("h-4 w-4", meta.toneClass)} strokeWidth={2.2} />
                      <span className="sr-only">{meta.label}</span>
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        </table>
      </div>
      {/* Visible key so the glyphs aren't decoded by colour/shape alone. */}
      {showKey && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border-soft px-4 py-2">
          {Object.values(CELL_META).map(({ Icon, toneClass, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium leading-4 text-secondary"
            >
              <Icon className={cn("h-3 w-3", toneClass)} strokeWidth={2.2} aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
