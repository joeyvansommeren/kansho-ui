"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { WorkflowCanvasNavContext } from "@/components/workflow/workflow-canvas";

export type WorkflowPortType = "trigger" | "data" | "control" | "error";

export interface WorkflowPort {
  id: string;
  label: string;
  type?: WorkflowPortType;
  connected?: boolean;
}

export interface WorkflowNodeProps {
  title: string;
  type?: string;
  icon?: React.ReactNode;
  description?: string;
  status?: ToolStatus;
  inputs?: WorkflowPort[];
  outputs?: WorkflowPort[];
  selected?: boolean;
  /** Position when placed inside a canvas. Omit for inline render. */
  x?: number;
  y?: number;
  width?: number;
  onClick?: () => void;
  className?: string;
}

const PORT_TONE: Record<WorkflowPortType, string> = {
  trigger: "bg-accent",
  data: "bg-badge",
  control: "bg-warning-fg",
  error: "bg-danger-strong",
};

function PortRow({
  port,
  side,
}: {
  port: WorkflowPort;
  side: "in" | "out";
}) {
  const tone = port.type ?? "data";
  const dot = (
    <span
      aria-hidden
      className={cn(
        "h-2 w-2 rounded-full border border-surface",
        PORT_TONE[tone],
        !port.connected && "opacity-50",
      )}
    />
  );
  return (
    <div
      className={cn(
        "relative flex items-center gap-1.5 px-3 py-1 text-[11px] text-secondary",
        side === "out" ? "flex-row-reverse text-right" : "flex-row",
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 -translate-y-1/2",
          side === "in" ? "-left-1" : "-right-1",
        )}
      >
        {dot}
      </span>
      <span className="truncate">{port.label}</span>
      {/* The dot encodes port type by colour and connection by opacity, both
          aria-hidden — surface those to assistive tech in text. */}
      <span className="sr-only">
        {" — "}
        {tone} port{port.connected ? "" : ", not connected"}
      </span>
    </div>
  );
}

export function WorkflowNode({
  title,
  type,
  icon,
  description,
  status,
  inputs,
  outputs,
  selected = false,
  x,
  y,
  width = 220,
  onClick,
  className,
}: WorkflowNodeProps) {
  const absolutePos = typeof x === "number" && typeof y === "number";

  // Roving-focus registration when rendered inside a WorkflowCanvas. Standalone
  // (no canvas) the node stays a plain focusable control when it is clickable.
  const nav = React.useContext(WorkflowCanvasNavContext);
  const nodeId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!nav) return;
    nav.register(nodeId, rootRef.current);
    return () => nav.unregister(nodeId);
  }, [nav, nodeId]);

  const inCanvas = !!nav;
  const focusable = inCanvas || !!onClick;
  const tabIndex = focusable
    ? inCanvas
      ? nav.activeId === null || nav.activeId === nodeId
        ? 0
        : -1
      : 0
    : undefined;

  // Label + status make the accessible name (rule 6 — status never colour-only).
  const accessibleName = [type, title, status && `status ${status}`]
    .filter(Boolean)
    .join(", ");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === "Enter" || e.key === " ") && onClick) {
      e.preventDefault();
      onClick();
      return;
    }
    if (
      nav &&
      (e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight")
    ) {
      // Stop the event before it reaches the canvas so node-roving and
      // canvas-pan arrow keys don't both fire — the canvas only pans when it,
      // not a node, has focus.
      e.preventDefault();
      e.stopPropagation();
      nav.move(nodeId, e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1);
    }
  };

  return (
    <div
      ref={rootRef}
      onClick={onClick}
      onKeyDown={focusable ? handleKeyDown : undefined}
      onFocus={inCanvas ? () => nav.focusNode(nodeId) : undefined}
      tabIndex={tabIndex}
      role={onClick ? "button" : focusable ? "group" : undefined}
      aria-pressed={onClick ? selected : undefined}
      aria-label={focusable ? accessibleName : undefined}
      style={absolutePos ? { left: x, top: y, width } : { width }}
      className={cn(
        // shadow-subtle, not shadow-card: the node's border is load-bearing
        // (default → hover → selected states), and shadow-card would add a
        // second 1px ring on top of it (§14/§21 — never border + ring shadow).
        "flex flex-col overflow-hidden rounded-lg border bg-surface text-left shadow-subtle outline-none transition-[background-color,border-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-accent/50",
        absolutePos ? "absolute" : "relative",
        selected
          ? "border-accent ring-2 ring-accent/20"
          : "border-border-default hover:border-icon",
        onClick && "cursor-pointer",
        className,
      )}
    >
      <header className="flex items-start gap-2 border-b border-border-soft bg-surface-hover px-3 py-2">
        {icon && (
          <span className="mt-0.5 inline-grid h-5 w-5 place-items-center rounded-md bg-surface text-icon">
            {icon}
          </span>
        )}
        <div className="min-w-0 flex-1">
          {/* wrap so long type+status combos drop to a second line instead of clipping mid-word */}
          <div className="flex flex-wrap items-center gap-1.5">
            {type && (
              <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.08em] text-accent-strong">
                {type}
              </span>
            )}
            {status && <StatusPill status={status} />}
          </div>
          <p className="mt-1 truncate text-[13px] font-semibold text-primary">
            {title}
          </p>
          {description && (
            <p className="mt-0.5 line-clamp-2 text-pretty text-[11px] leading-4 text-tertiary">
              {description}
            </p>
          )}
        </div>
      </header>

      {(inputs?.length || outputs?.length) && (
        <div className="grid grid-cols-2 gap-x-2 py-1.5">
          <div className="flex flex-col">
            {inputs?.map((p) => (
              <PortRow key={p.id} port={p} side="in" />
            ))}
          </div>
          <div className="flex flex-col">
            {outputs?.map((p) => (
              <PortRow key={p.id} port={p} side="out" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
