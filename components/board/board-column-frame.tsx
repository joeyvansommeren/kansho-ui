import * as React from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export type BoardColumnTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger";

const HEADER_DOT: Record<BoardColumnTone, string> = {
  neutral: "bg-border-strong",
  accent: "bg-accent",
  success: "bg-success-strong",
  warning: "bg-warning-fg",
  danger: "bg-danger-strong",
};

export interface BoardColumnFrameProps {
  title: string;
  /** Override the default title `<h3>` — e.g. an inline-editable input. Falls back to `title`. */
  titleNode?: React.ReactNode;
  count?: number;
  countNode?: React.ReactNode;
  tone?: BoardColumnTone;
  hint?: string;
  width?: number;
  className?: string;
  headerExtra?: React.ReactNode;
  headerBelow?: React.ReactNode;
  bodyClassName?: string;
  /** Ref for the scrollable body — lets a consumer make it a dnd droppable zone. */
  bodyRef?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
  onMore?: () => void;
  onAddCard?: () => void;
  addLabel?: string;
  addAriaLabel?: string;
}

export function BoardColumnFrame({
  title,
  titleNode,
  count,
  countNode,
  tone = "neutral",
  hint,
  width = 300,
  className,
  headerExtra,
  headerBelow,
  bodyClassName,
  bodyRef,
  children,
  onMore,
  onAddCard,
  addLabel = "Add card",
  addAriaLabel,
}: BoardColumnFrameProps) {
  return (
    <section
      style={{ width, minWidth: width }}
      className={cn(
        "flex h-full shrink-0 flex-col rounded-xl border border-border-soft bg-sidebar",
        className,
      )}
    >
      <header className={cn("px-3 py-2.5", headerBelow && "border-b border-border-soft")}>
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            // Optical nudge: uppercase caps centre slightly above the flex
            // centreline, so the dot rises half a pixel to sit with them.
            className={cn(
              "h-2 w-2 shrink-0 -translate-y-[0.5px] rounded-full",
              HEADER_DOT[tone],
            )}
          />
          {titleNode ?? (
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-secondary">
              {title}
            </h3>
          )}
          {countNode ??
            (typeof count === "number" && (
              <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-tertiary">
                {count}
              </span>
            ))}
          {hint && (
            <span className="ml-auto text-[10px] uppercase tracking-[0.06em] text-tertiary">
              {hint}
            </span>
          )}
          <div className={cn("flex items-center gap-0.5", !hint && "ml-auto")}>
            {headerExtra}
            {onMore && (
              <button
                type="button"
                onClick={onMore}
                aria-label={`More ${title} actions`}
                aria-haspopup="menu"
                className="relative inline-grid h-6 w-6 place-items-center rounded-md text-icon-muted outline-none transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <MoreHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>
        {headerBelow}
      </header>

      <div
        ref={bodyRef}
        className={cn(
          "flex flex-1 flex-col gap-2 overflow-y-auto px-2 py-2",
          bodyClassName,
        )}
      >
        {children}
      </div>

      {onAddCard && (
        <footer className="border-t border-border-soft p-1.5">
          <button
            type="button"
            onClick={onAddCard}
            aria-label={addAriaLabel ?? addLabel}
            className="press-feedback inline-flex w-full items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] font-medium text-tertiary outline-none hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            {addLabel}
          </button>
        </footer>
      )}
    </section>
  );
}
