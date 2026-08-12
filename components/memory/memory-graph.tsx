"use client";

import * as React from "react";
import { Box, CircleDot, Clock } from "lucide-react";
import { edgeKey } from "@/lib/edge-key";
import { cn } from "@/lib/utils";
import { Legend } from "@/components/ui/legend";
import { Tag } from "@/components/ui/tag";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";

export type MemoryNodeKind = "entity" | "episodic";

export interface MemoryGraphNode {
  id: string;
  label: string;
  kind: MemoryNodeKind;
  /** Pixel position inside the canvas (presentational — no layout engine). */
  x: number;
  y: number;
  /** Optional details shown when the node is selected. */
  detail?: { label: string; value: string }[];
  /** Episodic nodes point back to a raw source. */
  source?: string;
}

export interface MemoryGraphEdge {
  from: string;
  to: string;
  /** Relationship label, e.g. "works_at", "mentioned_in". */
  label?: string;
}

export interface MemoryGraphProps {
  nodes: MemoryGraphNode[];
  edges: MemoryGraphEdge[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  height?: number;
  className?: string;
}

const NODE_W = 132;
const NODE_H = 40;
/** Extra gap between node border and edge endpoint. */
const EDGE_PAD = 4;

/**
 * Given a line from centre of rect A to centre of rect B, return the point
 * where that line exits A's bounding box (plus padding). Standard
 * ray–AABB intersection against a centred rectangle.
 */
function clampToRect(
  cx: number,
  cy: number,
  w: number,
  h: number,
  tx: number,
  ty: number,
  pad: number,
): { x: number; y: number } {
  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };

  const hw = w / 2 + pad;
  const hh = h / 2 + pad;

  // Scale factors for hitting the vertical and horizontal edges.
  const sx = dx !== 0 ? hw / Math.abs(dx) : Infinity;
  const sy = dy !== 0 ? hh / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);

  return { x: cx + dx * s, y: cy + dy * s };
}

export function MemoryGraph({
  nodes,
  edges,
  selectedId,
  onSelect,
  height = 360,
  className,
}: MemoryGraphProps) {
  const byId = React.useMemo(
    () => new Map(nodes.map((n) => [n.id, n])),
    [nodes],
  );
  const selected = selectedId ? byId.get(selectedId) : undefined;

  // Canvas bounds so the scroll area (and the SVG) span every node, not just the
  // visible viewport — off-screen nodes stay reachable on narrow layouts instead
  // of being clipped by a fixed-size container.
  const contentW = nodes.length
    ? Math.max(...nodes.map((n) => n.x + NODE_W)) + 16
    : 0;
  const contentH = nodes.length
    ? Math.max(...nodes.map((n) => n.y + NODE_H)) + 16
    : 0;

  return (
    <div
      className={cn(
        "grid gap-2 lg:grid-cols-[minmax(0,1fr)_220px]",
        className,
      )}
    >
      {/* Adopts WorkflowCanvas's interactive viewport (its shipped answer for
          the same "fixed coords clip on narrow viewports" question): pan/zoom,
          keyboard, and fit-on-mount so every node is reachable at any width. */}
      <WorkflowCanvas
        interactive
        initialFit
        height={height}
        contentBounds={{ x: 0, y: 0, width: contentW, height: contentH }}
        className="rounded-xl"
        legend={
          <Legend
            items={[
              {
                id: "entity",
                label: "Entity",
                swatch: <CircleDot className="h-3 w-3 text-accent" strokeWidth={2} />,
              },
              {
                id: "episodic",
                label: "Episodic",
                swatch: <Clock className="h-3 w-3 text-warning-fg" strokeWidth={2} />,
              },
            ]}
          />
        }
      >
        <div className="relative" style={{ width: contentW, height: contentH }}>
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          {edges.map((e) => {
            const f = byId.get(e.from);
            const t = byId.get(e.to);
            if (!f || !t) return null;

            // Centre points of each node.
            const fcx = f.x + NODE_W / 2;
            const fcy = f.y + NODE_H / 2;
            const tcx = t.x + NODE_W / 2;
            const tcy = t.y + NODE_H / 2;

            // Clamp to bounding-box edges so lines don't cross through nodes.
            const p1 = clampToRect(fcx, fcy, NODE_W, NODE_H, tcx, tcy, EDGE_PAD);
            const p2 = clampToRect(tcx, tcy, NODE_W, NODE_H, fcx, fcy, EDGE_PAD);

            // Cubic bezier with control points offset toward the midpoint for
            // a gentle curve. The offset is perpendicular to the line so the
            // curve bows outward slightly — just enough to look organic without
            // being distracting.
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            // Perpendicular offset proportional to length (capped).
            const bow = Math.min(len * 0.12, 18);
            const nx = len > 0 ? -dy / len : 0;
            const ny = len > 0 ? dx / len : 0;
            const c1x = mx + nx * bow;
            const c1y = my + ny * bow;

            const d = `M ${p1.x} ${p1.y} Q ${c1x} ${c1y} ${p2.x} ${p2.y}`;

            return (
              <g key={edgeKey(e)}>
                <path
                  d={d}
                  fill="none"
                  className="stroke-border-default"
                  strokeWidth={1}
                />
                {e.label && (
                  <text
                    x={c1x}
                    y={c1y - 4}
                    textAnchor="middle"
                    className="fill-tertiary font-mono text-[9px]"
                  >
                    {e.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Text alternative for the aria-hidden SVG: relationships as a list so
            screen-reader users get the graph's topology, not just the nodes. */}
        {edges.length > 0 && (
          <ul className="sr-only">
            {edges.map((e) => {
              const f = byId.get(e.from);
              const t = byId.get(e.to);
              if (!f || !t) return null;
              return (
                <li key={edgeKey(e)}>
                  {f.label} {e.label ?? "is connected to"} {t.label}
                </li>
              );
            })}
          </ul>
        )}

        {nodes.map((n) => {
          const isSelected = selectedId === n.id;
          const Icon = n.kind === "entity" ? Box : Clock;
          const nodeClassName = cn(
            "absolute flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left",
            onSelect &&
              "outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
            n.kind === "entity"
              ? "bg-surface"
              : "border-dashed bg-surface-muted/40",
            isSelected
              ? "border-accent/60 bg-accent-soft ring-2 ring-accent/20"
              : cn("border-border-default", onSelect && "hover:bg-surface-hover"),
          );
          const nodeContent = (
            <>
              <Icon
                className={cn(
                  "h-3 w-3 shrink-0",
                  n.kind === "entity" ? "text-accent" : "text-warning-fg",
                )}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span className="truncate text-[12px] font-medium text-primary">
                {n.label}
              </span>
            </>
          );
          const nodeStyle = {
            left: n.x,
            top: n.y,
            width: NODE_W,
            height: NODE_H,
          };
          return onSelect ? (
            <button
              key={n.id}
              type="button"
              onClick={() => onSelect(n.id)}
              aria-pressed={isSelected}
              className={nodeClassName}
              style={nodeStyle}
            >
              {nodeContent}
            </button>
          ) : (
            <div key={n.id} className={nodeClassName} style={nodeStyle}>
              {nodeContent}
            </div>
          );
        })}
        </div>
      </WorkflowCanvas>

      <aside className="flex flex-col gap-2 rounded-xl bg-surface p-3 shadow-card">
        {selected ? (
          <>
            <div className="flex items-center gap-1.5">
              <Tag tone={selected.kind === "entity" ? "accent" : "warning"}>
                {selected.kind}
              </Tag>
            </div>
            <h3 className="text-balance text-[13px] font-medium text-primary">{selected.label}</h3>
            {selected.detail && (
              <dl className="flex flex-col gap-1">
                {selected.detail.map((d) => (
                  <div key={d.label} className="flex justify-between gap-2 text-[11px]">
                    <dt className="text-tertiary">{d.label}</dt>
                    <dd className="text-right tabular-nums text-secondary">{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {selected.source && (
              <p className="mt-1 border-t border-border-soft pt-2 font-mono text-[10px] text-tertiary">
                {selected.source}
              </p>
            )}
          </>
        ) : (
          <p className="text-pretty text-[11px] text-tertiary">
            Select a node to see its details and source.
          </p>
        )}
      </aside>
    </div>
  );
}
