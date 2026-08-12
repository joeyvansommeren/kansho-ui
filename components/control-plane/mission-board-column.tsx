import * as React from "react";
import { cn } from "@/lib/utils";
import {
  BoardColumnFrame,
  type BoardColumnTone,
} from "@/components/board/board-column-frame";

export type MissionBoardColumnTone = BoardColumnTone;

// Tinted fills bind alpha-encoded tokens (accent-soft/success-soft/danger-soft)
// per the 2026-06-02 decision — never opaque-token + opacity utility.
const META_TONE: Record<MissionBoardColumnTone, string> = {
  neutral: "bg-surface-muted text-secondary",
  accent: "bg-accent-soft text-accent-strong",
  success: "bg-success-soft text-success-strong",
  warning: "bg-warning-bg text-warning-fg",
  danger: "bg-danger-soft text-danger-strong",
};

export interface MissionBoardColumnMeta {
  /** Optional summary chips that sit under the column header — e.g. "12k tokens · $0.34". */
  label: string;
  tone?: MissionBoardColumnTone;
}

export interface MissionBoardColumnProps {
  title: string;
  count?: number;
  tone?: MissionBoardColumnTone;
  /** Short objective for the lane — e.g. "Awaiting human review". */
  description?: string;
  /** Operator stats that summarise everything in the lane. */
  meta?: MissionBoardColumnMeta[];
  /** Optional WIP cap. When count >= cap, the header dot flips to warning. */
  wipLimit?: number;
  children: React.ReactNode;
  onAddCard?: () => void;
  /** When provided, renders a trailing "More actions" button and invokes this on click. */
  onMore?: () => void;
  action?: React.ReactNode;
  width?: number;
  className?: string;
}

export function MissionBoardColumn({
  title,
  count,
  tone = "neutral",
  description,
  meta,
  wipLimit,
  children,
  onAddCard,
  onMore,
  action,
  width = 320,
  className,
}: MissionBoardColumnProps) {
  const overLimit =
    typeof wipLimit === "number" && typeof count === "number" && count >= wipLimit;
  const dotTone = overLimit ? "warning" : tone;

  return (
    <BoardColumnFrame
      title={title}
      tone={dotTone}
      width={width}
      className={className}
      headerExtra={action}
      onMore={onMore}
      onAddCard={onAddCard}
      addLabel="Queue mission"
      addAriaLabel={`Queue mission in ${title}`}
      countNode={
        typeof count === "number" ? (
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
              overLimit
                ? "bg-warning-bg text-warning-fg"
                : "bg-surface-muted text-tertiary",
            )}
          >
            {count}
            {typeof wipLimit === "number" && (
              <span className="text-tertiary"> / {wipLimit}</span>
            )}
          </span>
        ) : undefined
      }
      headerBelow={
        (description || (meta && meta.length > 0)) && (
          <div className="mt-2 flex flex-col gap-2">
            {description && (
              <p className="text-pretty text-[11px] leading-4 text-tertiary">{description}</p>
            )}
            {meta && meta.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {meta.map((item) => (
                  <span
                    key={item.label}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                      META_TONE[item.tone ?? "neutral"],
                    )}
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        )
      }
    >
      {children}
    </BoardColumnFrame>
  );
}
