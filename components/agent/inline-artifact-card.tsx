import * as React from "react";
import {
  BarChart3,
  Diff,
  Download,
  ExternalLink,
  File,
  FileText,
  GitPullRequest,
  ImageIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";

export type InlineArtifactKind =
  | "file"
  | "document"
  | "image"
  | "report"
  | "patch";

// One quiet neutral glyph per kind — the label carries the meaning, so kinds
// are not colour-coded (design.md §1: a single accent, no type-colour palette).
const KIND_ICON: Record<InlineArtifactKind, LucideIcon> = {
  file: File,
  document: FileText,
  image: ImageIcon,
  report: BarChart3,
  patch: GitPullRequest,
};

export interface InlineArtifactCardProps {
  /** Display name (with extension), e.g. "risk-report.pdf". */
  name: string;
  kind: InlineArtifactKind;
  /** One-line meta — size / kind / updated, e.g. "PDF · 82 KB · updated 2m ago". */
  meta?: string;
  /** Primary action. Renders the "Open" button. */
  onOpen?: () => void;
  /** Optional diff action. */
  onDiff?: () => void;
  /** Optional download action. */
  onDownload?: () => void;
  className?: string;
}

/**
 * The in-thread artifact affordance (the Claude-artifact / ChatGPT-canvas
 * pattern): a compact quiet surface card carrying a file-type glyph, name, a
 * one-line meta, and Open / Diff / Download actions. Sized to sit inside a prose
 * message column — no thumbnail, so nothing loads over the network.
 */
export function InlineArtifactCard({
  name,
  kind,
  meta,
  onOpen,
  onDiff,
  onDownload,
  className,
}: InlineArtifactCardProps) {
  const Icon = KIND_ICON[kind];

  return (
    <div
      className={cn(
        // Quiet surface card (§13): 1px soft border, no shadow, capped to the
        // prose column so it never spans a full-width reading measure.
        "flex max-w-[420px] items-center gap-3 rounded-lg border border-border-soft bg-surface px-3 py-2.5",
        className,
      )}
    >
      {/* Glyph tile — a neutral inset square, never a cropped fill (§12). */}
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-muted text-tertiary">
        <Icon className="h-4 w-4" strokeWidth={1.8} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-primary">{name}</p>
        {meta && <p className="truncate text-[11px] text-tertiary">{meta}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {onDiff && (
          <IconButton aria-label="View diff" onClick={onDiff} className="h-7 w-7">
            <Diff />
          </IconButton>
        )}
        {onDownload && (
          <IconButton
            aria-label="Download"
            onClick={onDownload}
            className="h-7 w-7"
          >
            <Download />
          </IconButton>
        )}
        {onOpen && (
          <Button variant="primary" size="sm" onClick={onOpen}>
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
            Open
          </Button>
        )}
      </div>
    </div>
  );
}
