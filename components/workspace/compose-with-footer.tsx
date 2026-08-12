"use client";

import * as React from "react";
import { GitBranch, FolderGit2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import { ComposeBox, type ComposeBoxProps } from "@/components/agent/compose-box";

export interface ComposeWithFooterProps extends ComposeBoxProps {
  /** Project / repo label. */
  project?: string;
  /** Branch label. */
  branch?: string;
  /** A turn is running — shows a quiet running indicator. */
  running?: boolean;
  /** Count of background processes, shown when > 0. */
  backgroundProcesses?: number;
  /** Wrapper class around the compose + footer stack. */
  containerClassName?: string;
}

/**
 * The compose box (plan/model controls) plus a session/project/branch footer
 * row showing running and background-process state. Thin wrapper over the
 * existing ComposeBox — all compose props pass straight through.
 */
export function ComposeWithFooter({
  project,
  branch,
  running = false,
  backgroundProcesses = 0,
  containerClassName,
  className,
  ...composeProps
}: ComposeWithFooterProps) {
  return (
    <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
      <ComposeBox {...composeProps} className={cn("max-w-none", className)} />
      <div className="flex items-center gap-3 px-1 text-[11px] text-tertiary">
        {project && (
          <span className="inline-flex min-w-0 items-center gap-1">
            <FolderGit2 className="h-3 w-3 shrink-0" strokeWidth={1.8} />
            <span className="truncate">{project}</span>
          </span>
        )}
        {branch && (
          <span className="inline-flex min-w-0 items-center gap-1">
            <GitBranch className="h-3 w-3 shrink-0" strokeWidth={1.8} />
            <span className="truncate">{branch}</span>
          </span>
        )}
        <span className="ml-auto flex items-center gap-3">
          {backgroundProcesses > 0 && (
            <span className="tabular-nums">
              {backgroundProcesses} background{" "}
              {backgroundProcesses === 1 ? "process" : "processes"}
            </span>
          )}
          {running && (
            <span className="inline-flex items-center gap-1 text-accent">
              <BrailleLoader className="text-[12px]" live aria-label="Running" />
              Running
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
