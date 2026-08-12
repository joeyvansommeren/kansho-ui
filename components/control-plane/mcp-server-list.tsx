"use client";

import * as React from "react";
import { MoreHorizontal, Plus, RefreshCw, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { StatusDot } from "@/components/agent/status-dot";
import { Toggle } from "@/components/ui/toggle";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import { Skeleton } from "@/components/loaders/skeleton";
import { Button } from "@/components/ui/button";

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export type MCPServerStatus = "connected" | "connecting" | "error" | "disabled";

export interface MCPServer {
  id: string;
  name: string;
  transport: "stdio" | "sse" | "http";
  status: MCPServerStatus;
  /** Omit when not connected. */
  toolCount?: number;
  /** One-line error reason (only when status="error"). */
  reason?: string;
  /** Optional custom logo; monogram fallback derived from name. */
  logo?: React.ReactNode;
}

export interface MCPServerListProps {
  servers: MCPServer[];
  /** Renders skeleton placeholder rows. */
  loading?: boolean;
  onAdd?: () => void;
  onToggle?: (id: string, enabled: boolean) => void;
  onReconnect?: (id: string) => void;
  onEdit?: (id: string) => void;
  onRemove?: (id: string) => void;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

/** Derive a two-letter monogram from the server name. */
function monogram(name: string): string {
  const words = name.trim().split(/[\s\-_]+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/** Map MCP status to StatusDot's StatusType vocabulary. */
function dotStatus(status: MCPServerStatus) {
  switch (status) {
    case "connected":
      return "success" as const;
    case "connecting":
      return "running" as const;
    case "error":
      return "error" as const;
    case "disabled":
      return "skipped" as const;
  }
}

/** Human-readable status label. */
function statusLabel(status: MCPServerStatus): string {
  switch (status) {
    case "connected":
      return "connected";
    case "connecting":
      return "connecting…";
    case "error":
      return "error";
    case "disabled":
      return "disabled";
  }
}

/* ------------------------------------------------------------------ */
/*  Server glyph                                                      */
/* ------------------------------------------------------------------ */

function ServerGlyph({
  name,
  logo,
  dimmed,
}: {
  name: string;
  logo?: React.ReactNode;
  dimmed?: boolean;
}) {
  if (logo) {
    return (
      <span
        className={cn(
          "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
          dimmed && "opacity-50",
        )}
      >
        {logo}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-muted text-[11px] font-semibold text-secondary",
        dimmed && "opacity-50",
      )}
    >
      {monogram(name)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Server card                                                       */
/* ------------------------------------------------------------------ */

function MCPServerCard({
  server,
  onToggle,
  onReconnect,
  onEdit,
  onRemove,
}: {
  server: MCPServer;
  onToggle?: (id: string, enabled: boolean) => void;
  onReconnect?: (id: string) => void;
  onEdit?: (id: string) => void;
  onRemove?: (id: string) => void;
}) {
  const isDisabled = server.status === "disabled";
  const isError = server.status === "error";
  const isConnecting = server.status === "connecting";
  const enabled = server.status !== "disabled";

  return (
    <Card
      variant="surface"
      className={cn(
        "w-full border-border-default",
        // danger-soft is the alpha-encoded destructive tint (2026-06-02 decision);
        // it carries its own dark-mode strength, so no dark: override needed.
        isError && "bg-danger-soft",
      )}
    >
      <CardContent className="flex items-center gap-3">
        <ServerGlyph
          name={server.name}
          logo={server.logo}
          dimmed={isDisabled}
        />
        <div className={cn("min-w-0 flex-1", isDisabled && "opacity-50")}>
          <span className="block text-[13px] font-medium text-primary">
            {server.name}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-tertiary">
            {isConnecting ? (
              <BrailleLoader
                aria-label="Connecting"
                className="shrink-0 text-[13px] leading-none text-secondary"
              />
            ) : (
              <StatusDot
                status={dotStatus(server.status)}
                pulse={false}
                size="h-1.5 w-1.5"
              />
            )}
            <span>{statusLabel(server.status)}</span>
            {isError && server.reason && (
              <>
                <span aria-hidden>&middot;</span>
                <span className="truncate text-danger-strong">
                  {server.reason}
                </span>
              </>
            )}
            {!isError && (
              <>
                <span aria-hidden>&middot;</span>
                <span className="font-mono text-[11px]">{server.transport}</span>
                {server.toolCount != null && (
                  <>
                    <span aria-hidden>&middot;</span>
                    <span className="tabular-nums">
                      {server.toolCount} tool{server.toolCount !== 1 ? "s" : ""}
                    </span>
                  </>
                )}
              </>
            )}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {isError && onReconnect && (
            // Recovery in place: an errored row shows Reconnect inline instead of
            // burying the only fix in the kebab (which keeps its entry too).
            <button
              type="button"
              onClick={() => onReconnect(server.id)}
              className="press-feedback inline-flex h-7 items-center gap-1 rounded-sm border border-border-default bg-surface px-2 text-[11px] font-medium text-primary outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <RefreshCw className="h-3 w-3" strokeWidth={2} />
              Reconnect
            </button>
          )}
          <Toggle
            aria-label={`${enabled ? "Disable" : "Enable"} ${server.name}`}
            checked={enabled}
            size="sm"
            disabled={!onToggle}
            onCheckedChange={(next) => onToggle?.(server.id, next)}
          />
          {(onReconnect || onEdit || onRemove) && (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <IconButton aria-label={`Actions for ${server.name}`}>
                  <MoreHorizontal />
                </IconButton>
              </DropdownMenu.Trigger>
              {/* Each action renders only when its handler is wired, so a host
                  that omits one doesn't show a dead menu item. */}
              <DropdownMenu.Content align="end">
                {onReconnect && (
                  <DropdownMenu.Item onSelect={() => onReconnect(server.id)}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reconnect
                  </DropdownMenu.Item>
                )}
                {onEdit && (
                  <DropdownMenu.Item onSelect={() => onEdit(server.id)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </DropdownMenu.Item>
                )}
                {onRemove && (
                  <>
                    <DropdownMenu.Separator />
                    <div className="px-1 py-0.5">
                      <InlineConfirmButton
                        idleLabel="Remove"
                        confirmLabel="Remove?"
                        onConfirm={() => onRemove(server.id)}
                        className="w-full justify-start"
                      />
                    </div>
                  </>
                )}
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Skeleton row                                                      */
/* ------------------------------------------------------------------ */

function MCPServerSkeleton() {
  return (
    <Card variant="surface" className="w-full border-border-default">
      <CardContent className="flex items-center gap-3">
        <Skeleton shape="rect" width={32} height={32} className="rounded-md" />
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton shape="text" width="40%" />
          <Skeleton shape="line" width="60%" />
        </div>
        <Skeleton shape="rect" width={36} height={20} className="rounded-full" />
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty state                                                       */
/* ------------------------------------------------------------------ */

function EmptyState({ onAdd }: { onAdd?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-soft px-6 py-10 text-center">
      <p className="text-balance text-[13px] text-secondary">No MCP servers yet</p>
      {onAdd && (
        <Button variant="primary" size="sm" onClick={onAdd}>
          <Plus className="h-3.5 w-3.5" />
          Add your first server
        </Button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  List                                                              */
/* ------------------------------------------------------------------ */

export function MCPServerList({
  servers,
  loading,
  onAdd,
  onToggle,
  onReconnect,
  onEdit,
  onRemove,
}: MCPServerListProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Skeleton shape="text" width={140} />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <MCPServerSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (servers.length === 0) {
    return <EmptyState onAdd={onAdd} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-secondary">
          Configured servers
          <span className="ml-1.5 tabular-nums text-tertiary">{servers.length}</span>
        </span>
        {onAdd && (
          <Button variant="secondary" size="xs" onClick={onAdd}>
            <Plus className="h-3 w-3" />
            Add
          </Button>
        )}
      </div>
      {servers.map((server, i) => (
        // Skeleton→content swap: rows rise in 4px with a fade, staggered 30ms,
        // delay capped at 6 rows. Reduced motion collapses this in globals.css.
        <div
          key={server.id}
          className="animate-enter-up"
          style={{ animationDelay: `${Math.min(i, 5) * 30}ms` }}
        >
          <MCPServerCard
            server={server}
            onToggle={onToggle}
            onReconnect={onReconnect}
            onEdit={onEdit}
            onRemove={onRemove}
          />
        </div>
      ))}
    </div>
  );
}
