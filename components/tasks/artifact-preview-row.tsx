import * as React from "react";
import {
  BarChart3,
  Braces,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GitPullRequest,
  Image as ImageIcon,
  Link2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { StatusPill } from "@/components/agent/status-pill";
import { ARTIFACT_META, type ArtifactState } from "./task-types";

export type ArtifactType =
  | "file"
  | "screenshot"
  | "report"
  | "patch"
  | "json"
  | "chart"
  | "link";

const TYPE_ICON: Record<ArtifactType, LucideIcon> = {
  file: FileText,
  screenshot: ImageIcon,
  report: FileText,
  patch: GitPullRequest,
  json: Braces,
  chart: BarChart3,
  link: Link2,
};

export interface ArtifactPreviewRowProps {
  type: ArtifactType;
  title: string;
  /** The agent that produced this artifact. */
  source?: string;
  createdAt?: string;
  /** Human-readable size, e.g. "4.2 KB". */
  size?: string;
  /** Confidence 0..1 — shown as a percentage when present. */
  confidence?: number;
  state: ArtifactState;
  onOpen?: () => void;
  onDownload?: () => void;
  onCopy?: () => void;
  /** Called when the user clicks "Retry" on a rejected artifact. */
  onRetry?: () => void;
  /** Called when the user clicks "Inspect" on a rejected artifact. */
  onInspect?: () => void;
  className?: string;
}

function ActionButton({
  label,
  Icon,
  onClick,
}: {
  label: string;
  Icon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <IconButton
      aria-label={label}
      onClick={onClick}
      // Pseudo-element extends the effective hit area to ~40px tall; the row
      // is tall enough, and ±1px horizontally keeps neighbours from overlapping.
      className="relative h-6 w-6 rounded-sm press-feedback before:absolute before:-inset-x-px before:-inset-y-2 before:content-[''] [&_svg]:h-3.5 [&_svg]:w-3.5"
    >
      <Icon strokeWidth={1.8} />
    </IconButton>
  );
}

/**
 * One artifact rendered as a dense row: type glyph, title, provenance meta,
 * lifecycle state, and the three universal artifact actions (open / download /
 * copy). Designed to stack inside `ArtifactStack`.
 */
export function ArtifactPreviewRow({
  type,
  title,
  source,
  createdAt,
  size,
  confidence,
  state,
  onOpen,
  onDownload,
  onCopy,
  onRetry,
  onInspect,
  className,
}: ArtifactPreviewRowProps) {
  const Icon = TYPE_ICON[type];
  const meta = ARTIFACT_META[state];

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border border-border-soft bg-surface px-3 py-2",
        className,
      )}
    >
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-surface-muted text-tertiary">
        <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-balance text-[12px] font-medium text-primary">{title}</p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-tertiary">
          {source && <span className="truncate">{source}</span>}
          {createdAt && <span className="tabular-nums">· {createdAt}</span>}
          {size && <span className="font-mono">· {size}</span>}
          {typeof confidence === "number" && (
            <span className="font-mono tabular-nums">
              · {Math.round(confidence * 100)}% conf.
            </span>
          )}
        </div>
      </div>

      <StatusPill status={meta.pill} label={meta.label} className="shrink-0" />

      {state === "rejected" && (onRetry || onInspect) && (
        <div className="flex shrink-0 items-center gap-1">
          {onRetry && (
            <Button
              size="xs"
              variant="secondary"
              className="relative press-feedback before:absolute before:-inset-x-px before:-inset-y-2 before:content-['']"
              onClick={onRetry}
            >
              Retry
            </Button>
          )}
          {onInspect && (
            <Button
              size="xs"
              variant="ghost"
              className="relative press-feedback before:absolute before:-inset-x-px before:-inset-y-2 before:content-['']"
              onClick={onInspect}
            >
              Inspect
            </Button>
          )}
        </div>
      )}

      {(onOpen || onDownload || onCopy) && (
        <div className="flex shrink-0 items-center gap-0.5">
          {onCopy && <ActionButton label="Copy" Icon={Copy} onClick={onCopy} />}
          {onDownload && (
            <ActionButton label="Download" Icon={Download} onClick={onDownload} />
          )}
          {onOpen && <ActionButton label="Open" Icon={ExternalLink} onClick={onOpen} />}
        </div>
      )}
    </div>
  );
}
