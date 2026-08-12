import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// press-feedback restates the full transition set: the Button base's
// `transition-colors` sorts later in the compiled CSS and would otherwise
// clobber the transition-property (dropping `transform`, so the press would
// snap). Tailwind's `ease-out` is the same curve as --kit-ease-out.
const PRESS_BUTTON =
  "press-feedback transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out";

export interface ApprovalAction {
  id: string;
  label: string;
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  onClick?: () => void;
}

export function ApprovalActions({
  actions,
  staticPreview = false,
  previewLabel = "Static preview — actions disabled",
  className,
}: {
  actions: ApprovalAction[];
  staticPreview?: boolean;
  previewLabel?: string;
  className?: string;
}) {
  const visible = actions.filter((action) => staticPreview || action.onClick);
  if (visible.length === 0) return null;

  return (
    <div className={className}>
      {visible.map((action) => (
        <Button
          key={action.id}
          size="sm"
          variant={action.variant ?? "primary"}
          onClick={action.onClick}
          disabled={staticPreview}
          // True push-buttons — the §16 press-feedback exception applies.
          className={cn(PRESS_BUTTON, staticPreview && "opacity-60")}
        >
          {action.label}
        </Button>
      ))}
      {staticPreview && (
        <span className="text-[11px] text-tertiary">{previewLabel}</span>
      )}
    </div>
  );
}
