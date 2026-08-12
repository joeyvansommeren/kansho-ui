import * as React from "react";
import { FileBox } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ArtifactPreviewRow,
  type ArtifactPreviewRowProps,
} from "./artifact-preview-row";

export interface ArtifactStackItem
  extends Omit<ArtifactPreviewRowProps, "className"> {
  id: string;
}

/* Entrance stagger: 40ms per row, capped at six rows — later rows share the
   last delay so a long stack never keeps the user waiting. Static class
   literals so Tailwind can see the arbitrary values. */
const STAGGER_DELAY = [
  "",
  "[animation-delay:40ms]",
  "[animation-delay:80ms]",
  "[animation-delay:120ms]",
  "[animation-delay:160ms]",
  "[animation-delay:200ms]",
];

export interface ArtifactStackProps {
  /** Optional section title, e.g. "Generated artifacts". */
  title?: string;
  artifacts: ArtifactStackItem[];
  /** Per-artifact handlers, applied to every row when provided. */
  onOpen?: (id: string) => void;
  onDownload?: (id: string) => void;
  onCopy?: (id: string) => void;
  className?: string;
}

/**
 * A vertical stack of generated artifacts — files, screenshots, reports,
 * patches, structured JSON, charts, links. Thin wrapper that keeps the rows
 * aligned and surfaces an empty state; per-row rendering is delegated to
 * `ArtifactPreviewRow`.
 */
export function ArtifactStack({
  title,
  artifacts,
  onOpen,
  onDownload,
  onCopy,
  className,
}: ArtifactStackProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {title && (
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            {title}
          </span>
          <span className="text-[11px] tabular-nums text-tertiary">
            {artifacts.length}
          </span>
        </div>
      )}

      {artifacts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border-soft bg-surface px-4 py-8 text-center">
          <FileBox className="h-5 w-5 text-tertiary" strokeWidth={1.6} />
          <p className="text-balance text-[12px] text-tertiary">No artifacts yet</p>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          {artifacts.map(({ id, ...rest }, i) => (
            <ArtifactPreviewRow
              key={id}
              {...rest}
              className={cn(
                "animate-enter-up",
                STAGGER_DELAY[Math.min(i, STAGGER_DELAY.length - 1)],
              )}
              onOpen={onOpen && rest.onOpen === undefined ? () => onOpen(id) : rest.onOpen}
              onDownload={
                onDownload && rest.onDownload === undefined
                  ? () => onDownload(id)
                  : rest.onDownload
              }
              onCopy={onCopy && rest.onCopy === undefined ? () => onCopy(id) : rest.onCopy}
            />
          ))}
        </div>
      )}
    </div>
  );
}
