"use client";

import * as React from "react";
import { CheckCircle2, ChevronDown, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";

export type ConnectScope = "once" | "session" | "always";
export type ConnectStatus = "pending" | "connected" | "denied";

const SCOPE_LABELS: Record<ConnectScope, string> = {
  once: "Allow once",
  session: "Allow this session",
  always: "Always allow",
};

const SCOPE_ORDER: ConnectScope[] = ["once", "session", "always"];

// press-feedback restates the full transition set: the Button base's
// `transition-colors` sorts later in the compiled CSS and would otherwise
// clobber the transition-property (dropping `transform`, so the press would
// snap). Tailwind's `ease-out` is the same curve as --kit-ease-out.
const PRESS_BUTTON =
  "press-feedback transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out";

export interface SoftwareConnectCardProps {
  /** The requesting app, e.g. "Profound". */
  app: string;
  /** The tool being connected to, e.g. "Framer". */
  tool: string;
  /** Brand mark for the tool; falls back to a monogram (first letter of `tool`). */
  logo?: React.ReactNode;
  /** Resolution state. Actions show only while "pending". */
  status?: ConnectStatus;
  /** The one-click scope on the primary segment. Default "once" — the safest
      grant. "This session" and "Always allow" remain in the split-button menu;
      consumers may opt up explicitly. */
  defaultScope?: ConnectScope;
  /** Fires with the chosen scope (primary click → defaultScope; menu → that scope). */
  onApprove?: (scope: ConnectScope) => void;
  onDeny?: () => void;
  className?: string;
}

/** "Always allow ▾" — a primary split-button: default action + a scope menu. */
function ConnectSplitButton({
  defaultScope,
  onApprove,
}: {
  defaultScope: ConnectScope;
  onApprove: (scope: ConnectScope) => void;
}) {
  return (
    <div className="inline-flex">
      {/* Both segments are true push-buttons — §16 press-feedback exception. */}
      <Button
        variant="primary"
        size="sm"
        className={cn(PRESS_BUTTON, "rounded-r-none")}
        onClick={() => onApprove(defaultScope)}
      >
        {SCOPE_LABELS[defaultScope]}
      </Button>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button
            variant="primary"
            size="sm"
            aria-label="Choose approval scope"
            className={cn(PRESS_BUTTON, "rounded-l-none border-l border-inverse/25 px-1.5")}
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="start">
          {SCOPE_ORDER.map((scope) => (
            <DropdownMenu.Item key={scope} onSelect={() => onApprove(scope)}>
              {SCOPE_LABELS[scope]}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  );
}

/**
 * A logo-led approval card for connecting an agent to an external software tool
 * (Framer, Slack, Figma…). Distinct from the generic permission gate: brand-led,
 * with a scope split-button and resolved connected / denied states.
 */
export function SoftwareConnectCard({
  app,
  tool,
  logo,
  status = "pending",
  defaultScope = "once",
  onApprove,
  onDeny,
  className,
}: SoftwareConnectCardProps) {
  const monogram = tool.trim().charAt(0).toUpperCase();

  return (
    <article className={cn("rounded-lg bg-surface p-4 shadow-card", className)}>
      {/* Brand logo tiles keep a light backing in BOTH themes — monochrome
          brand marks (e.g. Framer's black glyph) vanish on a dark tile. */}
      <span
        aria-hidden="true"
        className="grid h-9 w-9 place-items-center overflow-hidden rounded-lg border border-border-soft bg-white p-1.5 text-[14px] font-semibold text-black/65"
      >
        {logo ?? monogram}
      </span>

      <p
        aria-live="polite"
        className="mt-3 flex items-center gap-1.5 text-balance text-[13px] font-medium"
      >
        {status === "connected" && (
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-success-strong"
            strokeWidth={2}
            aria-hidden="true"
          />
        )}
        {status === "denied" && (
          <XCircle
            className="h-4 w-4 shrink-0 text-secondary"
            strokeWidth={2}
            aria-hidden="true"
          />
        )}
        {/* secondary, not tertiary — the denied message must stay legible when the card is dimmed */}
        <span className={status === "denied" ? "text-secondary" : "text-primary"}>
          {status === "pending" && `${app} wants to connect to ${tool}`}
          {status === "connected" && `${app} is connected to ${tool}`}
          {status === "denied" && `Connection to ${tool} denied`}
        </span>
      </p>

      {status === "pending" && (onApprove || onDeny) && (
        <div className="mt-3 flex items-center gap-2">
          {onApprove && (
            <ConnectSplitButton defaultScope={defaultScope} onApprove={onApprove} />
          )}
          {onDeny && (
            <Button
              variant="secondary"
              size="sm"
              className={PRESS_BUTTON}
              onClick={onDeny}
            >
              Deny
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
