import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

interface ActionModalProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  open?: boolean;
  onClose?: () => void;
  title: string;
  children: React.ReactNode;
}

export function ActionModal({
  open = true,
  onClose,
  title,
  className,
  children,
  ...props
}: ActionModalProps) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose?.();
      }}
    >
      <DialogPrimitive.Portal>
        {/* Modal recipe (design.md §16): overlay fades 200ms, exits faster. */}
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay duration-200 data-[state=closed]:duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          aria-modal="true"
          aria-describedby={undefined}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex w-[calc(100vw-32px)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl bg-surface shadow-elevated outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            // Content enters centred: fade + zoom from 0.95, 200ms ease-out-quint; exit ~150ms.
            "duration-200 ease-out-quint data-[state=closed]:duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 motion-reduce:animate-none",
            className,
          )}
          {...props}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

interface ActionModalBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function ActionModalBody({
  className,
  children,
  ...props
}: ActionModalBodyProps) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-y-auto",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface ActionModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  sticky?: boolean;
}

export function ActionModalFooter({
  className,
  children,
  sticky = false,
  ...props
}: ActionModalFooterProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 border-t border-border-soft bg-surface/95 px-3 py-2.5 backdrop-blur",
        sticky && "sticky bottom-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
