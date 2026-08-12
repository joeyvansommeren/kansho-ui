import * as React from "react";
import { Plus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

export interface NewSessionButtonProps extends Omit<ButtonProps, "children"> {
  label?: string;
  ref?: React.Ref<HTMLButtonElement>;
}

/**
 * The new-session action aligned to the right of the launcher header.
 * A thin wrapper over `Button` with a leading plus glyph.
 */
export function NewSessionButton({ label = "New session", ref, ...props }: NewSessionButtonProps) {
  return (
    <Button ref={ref} size="md" {...props}>
      <Plus className="h-3.5 w-3.5" strokeWidth={2} />
      {label}
    </Button>
  );
}
