"use client";

import * as React from "react";
import { Eye, Minus, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Legend } from "@/components/ui/legend";
import { DataTable, type DataTableColumn } from "@/components/surfaces/data-table";
import { MEMORY_LAYER_META, type MemoryLayer } from "./memory-types";

/** What an agent may do with a given memory layer. */
export type MemoryAccess = "read-write" | "read" | "none";

export interface MatrixAgent {
  id: string;
  name: string;
  /** Access per layer. Missing entries are treated as "none". */
  access: Partial<Record<MemoryLayer, MemoryAccess>>;
}

export interface SharedMemoryMatrixProps {
  agents: MatrixAgent[];
  /** Which layers to show as columns, in order. */
  layers: MemoryLayer[];
  caption?: string;
  className?: string;
}

// Deliberate deviation from the permission-scope-map vocabulary (denied -> danger):
// this is an access *grant* grid, not a denial view. Most agents lack access to most
// layers by default, so "none" stays quiet (neutral) rather than rendering a wall of
// red; "read" uses accent as an informational partial grant, not a warning.
const ACCESS_META: Record<
  MemoryAccess,
  { Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; bg: string; fg: string; label: string }
> = {
  // Cell fills bind the alpha-encoded tint tokens — they already carry the
  // stronger dark-mode alpha, so no dark: override is needed.
  "read-write": { Icon: Pencil, bg: "bg-success-soft", fg: "text-success-strong", label: "Read & write" },
  read: { Icon: Eye, bg: "bg-accent-soft", fg: "text-accent", label: "Read only" },
  none: { Icon: Minus, bg: "bg-surface-muted", fg: "text-tertiary", label: "No access" },
};

function AccessCell({ layer, agent }: { layer: MemoryLayer; agent: MatrixAgent }) {
  const access = agent.access[layer] ?? "none";
  const meta = ACCESS_META[access];
  const Icon = meta.Icon;
  return (
    <span
      className={cn(
        "inline-grid h-6 w-6 place-items-center rounded-md",
        meta.bg,
        meta.fg,
      )}
      title={meta.label}
    >
      <Icon className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
      <span className="sr-only">{meta.label}</span>
    </span>
  );
}

export function SharedMemoryMatrix({
  agents,
  layers,
  caption,
  className,
}: SharedMemoryMatrixProps) {
  const columns: DataTableColumn<MatrixAgent>[] = React.useMemo(
    () => [
      {
        id: "agent",
        header: "Agent",
        cell: (row) => (
          <span className="text-[12px] font-medium text-primary">{row.name}</span>
        ),
      },
      ...layers.map((l): DataTableColumn<MatrixAgent> => ({
        id: l,
        header: MEMORY_LAYER_META[l].label,
        align: "center" as const,
        cell: (row) => <AccessCell layer={l} agent={row} />,
      })),
    ],
    [layers],
  );

  const legendFooter = (
    <footer className="border-t border-border-soft bg-surface-hover px-3 py-1.5">
      <Legend
        className="border-0 bg-transparent p-0 text-[10px] uppercase tracking-[0.06em] shadow-none backdrop-blur-0"
        items={(Object.keys(ACCESS_META) as MemoryAccess[]).map((m) => {
          const meta = ACCESS_META[m];
          const Icon = meta.Icon;
          return {
            id: m,
            label: meta.label,
            swatch: (
              <span className={cn("inline-grid h-3.5 w-3.5 place-items-center rounded-sm", meta.bg, meta.fg)}>
                <Icon className="h-2 w-2" strokeWidth={2.4} aria-hidden="true" />
              </span>
            ),
          };
        })}
      />
    </footer>
  );

  return (
    <DataTable
      columns={columns}
      rows={agents}
      getRowId={(a) => a.id}
      density="compact"
      hover={false}
      caption={caption}
      footer={legendFooter}
      stickyFirstColumn
      className={cn("rounded-xl", className)}
    />
  );
}
