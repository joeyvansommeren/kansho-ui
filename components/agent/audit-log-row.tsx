"use client";

import * as React from "react";
import {
  ChevronRight,
  FileEdit,
  FileText,
  Globe,
  Key,
  PlayCircle,
  ShieldCheck,
  Terminal,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/tag";
import { Time } from "@/components/ui/time";

export type AuditEventType =
  | "tool"
  | "read"
  | "write"
  | "delete"
  | "network"
  | "approval"
  | "auth"
  | "run";

const EVENT: Record<
  AuditEventType,
  {
    label: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    tone: "neutral" | "accent" | "success" | "warning" | "danger";
  }
> = {
  tool: { label: "Tool", Icon: Terminal, tone: "neutral" },
  read: { label: "Read", Icon: FileText, tone: "neutral" },
  write: { label: "Write", Icon: FileEdit, tone: "accent" },
  delete: { label: "Delete", Icon: Trash2, tone: "danger" },
  network: { label: "Network", Icon: Globe, tone: "accent" },
  approval: { label: "Approval", Icon: ShieldCheck, tone: "success" },
  auth: { label: "Auth", Icon: Key, tone: "warning" },
  run: { label: "Run", Icon: PlayCircle, tone: "accent" },
};

export interface AuditLogRowProps {
  /** Machine-parseable values (ISO/epoch/Date) tick live; freeform display
   * strings render untouched. */
  timestamp: string | number | Date;
  event: AuditEventType;
  actor: string;
  agent?: string;
  target: string;
  outcome?: "ok" | "blocked" | "error";
  details?: React.ReactNode;
  className?: string;
}

export function AuditLogRow({
  timestamp,
  event,
  actor,
  agent,
  target,
  outcome = "ok",
  details,
  className,
}: AuditLogRowProps) {
  const [open, setOpen] = React.useState(false);
  const meta = EVENT[event];
  const Icon = meta.Icon;
  const expandable = details !== undefined;
  const panelId = React.useId();

  const rowClassName = cn(
    "grid w-full grid-cols-[112px_24px_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 text-left text-[12px] transition-colors",
    expandable ? "cursor-pointer hover:bg-surface-hover" : "cursor-default",
  );

  const rowChildren = (
    <>
      <Time
        value={timestamp}
        className="font-mono text-[11px] text-tertiary"
      />
      <span
        className={cn(
          "grid h-5 w-5 place-items-center rounded-sm text-icon-muted",
          event === "delete" && "text-danger-strong",
          event === "write" && "text-accent",
          event === "approval" && "text-success-strong",
          event === "auth" && "text-warning-fg",
        )}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
      <span className="flex min-w-0 items-center gap-2">
        <Tag tone={meta.tone}>{meta.label}</Tag>
        <span className="truncate font-mono text-[11px] text-primary" title={target}>
          {target}
        </span>
        <span className="truncate text-[11px] text-tertiary">
          by <span className="text-secondary">{actor}</span>
          {agent && (
            <>
              {" · "}
              <span className="font-mono">{agent}</span>
            </>
          )}
        </span>
        {outcome !== "ok" && (
          <Tag tone={outcome === "blocked" ? "warning" : "danger"}>
            {outcome}
          </Tag>
        )}
      </span>
      <span className="flex items-center gap-1 text-tertiary">
        {expandable && (
          <ChevronRight
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-200 ease-in-out-strong",
              open && "rotate-90",
            )}
            strokeWidth={2}
          />
        )}
      </span>
    </>
  );

  return (
    <div
      className={cn(
        "border-b border-border-soft last:border-b-0",
        className,
      )}
    >
      {expandable ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          // Inset ring: the row runs edge-to-edge inside a clipped list
          // container, so an outer ring would be cut off.
          className={cn(
            rowClassName,
            "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50",
          )}
        >
          {rowChildren}
        </button>
      ) : (
        <div className={rowClassName}>{rowChildren}</div>
      )}
      {expandable && open && (
        // Enter-only rise: the panel unmounts on collapse, so absence
        // assertions stay valid and no exit choreography is needed.
        <div
          id={panelId}
          className="animate-enter-up border-t border-border-soft bg-surface-muted/30 px-12 py-2.5 text-[11px] leading-5 text-secondary"
        >
          {details}
        </div>
      )}
    </div>
  );
}
