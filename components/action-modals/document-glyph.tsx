import * as React from "react";
import { FileText, Layers, Lock, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export type DocumentGlyphKind = "stack" | "people" | "lock" | "doc";

interface DocumentGlyphProps {
  kind: DocumentGlyphKind;
  className?: string;
}

const ICON_MAP = {
  stack: { Icon: Layers, color: "text-secondary" },
  people: { Icon: Users, color: "text-badge" },
  lock: { Icon: Lock, color: "text-secondary" },
  doc: { Icon: FileText, color: "text-secondary" },
} as const;

export function DocumentGlyph({ kind, className }: DocumentGlyphProps) {
  const { Icon, color } = ICON_MAP[kind];
  return (
    <Icon
      strokeWidth={1.8}
      className={cn("h-[18px] w-[18px] shrink-0", color, className)}
    />
  );
}
