import * as React from "react";
import { cn } from "@/lib/utils";

export type FileKind = "PDF" | "XLS" | "CSV" | "DOC";

// File-type badges use one quiet neutral fill (the type label carries the
// meaning). Status hues (red/green) are reserved for real state, and the kit
// runs on a single accent (design.md §1), so file types are not colour-coded.
const KIND_COLOR: Record<FileKind, string> = {
  PDF: "bg-primary",
  XLS: "bg-primary",
  CSV: "bg-primary",
  DOC: "bg-primary",
};

interface FileIconProps {
  kind: FileKind;
  size?: "sm" | "md";
  className?: string;
}

export function FileIcon({ kind, size = "md", className }: FileIconProps) {
  const dims =
    size === "sm"
      ? "h-7 w-[22px] [&>svg]:h-7 [&>svg]:w-[22px]"
      : "h-[42px] w-[34px] [&>svg]:h-[42px] [&>svg]:w-[34px]";

  return (
    <span
      className={cn(
        "relative inline-grid place-items-center text-tertiary",
        dims,
        className,
      )}
    >
      <svg viewBox="0 0 34 42" fill="none" aria-hidden="true">
        <path
          d="M4 1H21L33 13V38C33 39.66 31.66 41 30 41H4C2.34 41 1 39.66 1 38V4C1 2.34 2.34 1 4 1Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M21 1V11C21 12.1 21.9 13 23 13H33"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>
      <span
        className={cn(
          "absolute bottom-1.5 left-0 rounded-sm px-[3px] py-[1px] text-[9px] font-bold leading-[11px] text-inverse",
          KIND_COLOR[kind],
        )}
      >
        {kind}
      </span>
    </span>
  );
}
