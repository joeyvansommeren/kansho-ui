import * as React from "react";
import { cn } from "@/lib/utils";

export type WorkflowEdgeTone = "idle" | "active" | "warning" | "error" | "success";
export type WorkflowEdgeStyle = "solid" | "dashed";

export interface WorkflowEdgePoint {
  x: number;
  y: number;
}

export interface WorkflowEdgeProps {
  from: WorkflowEdgePoint;
  to: WorkflowEdgePoint;
  tone?: WorkflowEdgeTone;
  edgeStyle?: WorkflowEdgeStyle;
  /** Render a moving dash to suggest in-flight data. */
  animated?: boolean;
  /** Label rendered at the midpoint. */
  label?: string;
  /** Vertical offset for the midpoint label to avoid overlapping short edges. */
  labelOffsetY?: number;
  /** When true, draws an arrowhead at the destination. */
  arrow?: boolean;
  className?: string;
  ariaLabel?: string;
}

const TONE_STROKE: Record<WorkflowEdgeTone, string> = {
  idle: "var(--kit-color-border-default)",
  active: "var(--kit-color-accent)",
  warning: "var(--kit-color-warning-fg)",
  error: "var(--kit-color-danger-strong)",
  success: "var(--kit-color-success-strong)",
};

const LABEL_TONE: Record<WorkflowEdgeTone, string> = {
  idle: "bg-surface text-tertiary border-border-soft",
  active: "bg-surface text-accent border-accent/30",
  warning: "bg-surface text-warning-fg border-warning-fg/30",
  error: "bg-surface text-danger-strong border-danger-strong/30",
  success: "bg-surface text-success-strong border-success-strong/30",
};

export function WorkflowEdge({
  from,
  to,
  tone = "idle",
  edgeStyle = "solid",
  animated = false,
  label,
  labelOffsetY = 0,
  arrow = true,
  className,
  ariaLabel,
}: WorkflowEdgeProps) {
  const minX = Math.min(from.x, to.x) - 24;
  const minY = Math.min(from.y, to.y) - 24;
  const maxX = Math.max(from.x, to.x) + 24;
  const maxY = Math.max(from.y, to.y) + 24;
  const width = maxX - minX;
  const height = maxY - minY;

  const fx = from.x - minX;
  const fy = from.y - minY;
  const tx = to.x - minX;
  const ty = to.y - minY;
  const offset = Math.max(48, Math.abs(tx - fx) / 2);
  const path = `M ${fx} ${fy} C ${fx + offset} ${fy}, ${tx - offset} ${ty}, ${tx} ${ty}`;
  const stroke = TONE_STROKE[tone];
  // Non-idle tones carry meaning (active/warning/error/success) — give AT a
  // text equivalent when the consumer hasn't supplied a label/ariaLabel.
  const resolvedAriaLabel =
    ariaLabel ?? (tone !== "idle" ? `${tone} connection` : undefined);
  const dasharray = edgeStyle === "dashed" || animated ? "5 4" : undefined;
  const uid = React.useId();
  const arrowId = `edge-arrow-${uid}`;

  return (
    <div
      aria-label={resolvedAriaLabel}
      role={resolvedAriaLabel ? "img" : undefined}
      className={cn("pointer-events-none absolute", className)}
      style={{ left: minX, top: minY, width, height }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
      >
        {arrow && (
          <defs>
            <marker
              id={arrowId}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={stroke} />
            </marker>
          </defs>
        )}
        <path
          d={path}
          fill="none"
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeDasharray={dasharray}
          markerEnd={arrow ? `url(#${arrowId})` : undefined}
          className={cn(animated && "animate-workflow-edge-dash")}
        />
      </svg>
      {label && (
        <span
          className={cn(
            // z-10 keeps the label pill above node cards — labels were clipped behind adjacent nodes
            "pointer-events-auto absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
            LABEL_TONE[tone],
          )}
          style={{
            left: (fx + tx) / 2,
            top: (fy + ty) / 2 + labelOffsetY,
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
