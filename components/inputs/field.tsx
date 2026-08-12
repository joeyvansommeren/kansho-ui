import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  TriangleAlert,
} from "lucide-react";
import { Spinner } from "@/components/loaders/spinner";
import { cn } from "@/lib/utils";

export type FieldStatus =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "disabled"
  | "loading";

export interface FieldProps {
  label?: string;
  /** Manual override for the generated input id. Field auto-generates one via useId(). */
  htmlFor?: string;
  optional?: boolean;
  hint?: string;
  status?: FieldStatus;
  statusMessage?: string;
  trailingLabel?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

const STATUS_META: Record<
  FieldStatus,
  { icon: React.ReactNode; tone: string }
> = {
  default: { icon: null, tone: "text-tertiary" },
  success: {
    icon: <CheckCircle2 className="h-3 w-3" strokeWidth={1.8} />,
    tone: "text-success-strong",
  },
  warning: {
    icon: <TriangleAlert className="h-3 w-3" strokeWidth={1.8} />,
    tone: "text-warning-fg",
  },
  error: {
    icon: <AlertCircle className="h-3 w-3" strokeWidth={1.8} />,
    tone: "text-danger-strong",
  },
  disabled: { icon: null, tone: "text-disabled" },
  loading: {
    icon: <Spinner size="sm" />,
    tone: "text-secondary",
  },
};

type WiredChildProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

export function Field({
  label,
  htmlFor,
  optional,
  hint,
  status = "default",
  statusMessage,
  trailingLabel,
  description,
  children,
  className,
}: FieldProps) {
  const meta = STATUS_META[status];
  const autoId = React.useId();
  const inputId = htmlFor ?? autoId;
  const descriptionId = description ? `${autoId}-desc` : undefined;
  const messageText = statusMessage ?? hint;
  const messageId = messageText ? `${autoId}-msg` : undefined;
  const describedBy =
    [descriptionId, messageId].filter(Boolean).join(" ") || undefined;
  const isError = status === "error";

  // When the child is a single valid element, thread id + aria-describedby +
  // aria-invalid down so the label, description, and status message connect to
  // it for assistive tech. Consumer-supplied props always win.
  const wiredChild = React.isValidElement<WiredChildProps>(children)
    ? React.cloneElement(children, {
        id: children.props.id ?? inputId,
        "aria-describedby":
          children.props["aria-describedby"] ?? describedBy,
        "aria-invalid": children.props["aria-invalid"] ?? (isError || undefined),
      })
    : children;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {(label || trailingLabel) && (
        <div className="flex items-baseline justify-between gap-2">
          {label && (
            <label
              htmlFor={inputId}
              className="text-[12px] font-medium text-primary"
            >
              {label}
              {optional && (
                <span className="ml-1 text-tertiary">(optional)</span>
              )}
            </label>
          )}
          {trailingLabel && (
            <span className="text-[11px] text-tertiary">{trailingLabel}</span>
          )}
        </div>
      )}
      {description && (
        <p
          id={descriptionId}
          className="text-pretty text-[11px] leading-4 text-tertiary"
        >
          {description}
        </p>
      )}
      {wiredChild}
      {messageText && (
        <div
          id={messageId}
          // Severity ladder: a blocking error is announced assertively
          // (role="alert"); progress/success/warning are non-blocking updates
          // announced politely; a passive hint is not announced at all.
          role={isError ? "alert" : undefined}
          aria-live={
            !isError &&
            (status === "loading" ||
              status === "success" ||
              status === "warning")
              ? "polite"
              : undefined
          }
          className={cn(
            "flex items-center gap-1 text-[11px]",
            // Message appearance: small fade + 4px rise so status changes
            // land softly. Gated behind motion-safe per design.md §16.
            "motion-safe:animate-in fade-in-0 slide-in-from-bottom-1 duration-150 ease-out-quint",
            // Blocking states carry more weight than passive ones, so the
            // ladder reads by typography as well as colour.
            (isError || status === "warning") && "font-medium",
            meta.tone,
          )}
        >
          {(meta.icon || !statusMessage) && (
            <span className="shrink-0">
              {meta.icon ?? <Info className="h-3 w-3" strokeWidth={1.8} />}
            </span>
          )}
          <span className="leading-4">{messageText}</span>
        </div>
      )}
    </div>
  );
}

export function fieldRing(status: FieldStatus = "default") {
  switch (status) {
    case "success":
      return "border-success-strong/60 focus-within:border-success-strong focus-within:ring-success-strong/20";
    case "warning":
      return "border-warning-fg/50 focus-within:border-warning-fg focus-within:ring-warning-fg/20";
    case "error":
      return "border-danger-strong/60 focus-within:border-danger-strong focus-within:ring-danger-strong/20";
    case "disabled":
      return "cursor-not-allowed bg-surface-muted text-disabled";
    default:
      return "border-border-default focus-within:border-accent focus-within:ring-accent/50";
  }
}
