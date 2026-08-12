"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type SheetSide = "right" | "left";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  footer?: React.ReactNode;
  hideClose?: boolean;
  dismissible?: boolean;
  className?: string;
}

const MODAL_SIZE = {
  sm: "max-w-[400px]",
  md: "max-w-[560px]",
  lg: "max-w-[760px]",
} as const;

export function Modal({
  open,
  onClose,
  ariaLabel,
  title,
  description,
  size = "md",
  children,
  footer,
  hideClose,
  dismissible = true,
  className,
}: ModalProps) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && dismissible) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:duration-200 data-[state=closed]:duration-150 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          aria-label={ariaLabel}
          aria-modal="true"
          onPointerDownOutside={(event) => {
            if (!dismissible) event.preventDefault();
          }}
          onEscapeKeyDown={(event) => {
            if (!dismissible) event.preventDefault();
          }}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl bg-surface shadow-elevated outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            // §16: modal enters centred (no origin-aware growth) at 200ms
            // ease-out-quint; the exit runs faster (~75%) and stays quieter.
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 ease-out-quint data-[state=open]:duration-200 data-[state=closed]:duration-150 motion-reduce:animate-none",
            MODAL_SIZE[size],
            className,
          )}
        >
          {title ? (
            <header className="flex items-start gap-3 border-b border-border-soft px-4 py-3">
              <div className="min-w-0 flex-1">
                <DialogPrimitive.Title className="text-balance text-[14px] font-semibold text-primary">
                  {title}
                </DialogPrimitive.Title>
                {description && (
                  <DialogPrimitive.Description className="mt-0.5 text-pretty text-[12px] text-secondary">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              {!hideClose && (
                <DialogPrimitive.Close asChild>
                  <button
                    type="button"
                    aria-label="Close"
                    className="relative inline-grid h-7 w-7 shrink-0 place-items-center rounded-full text-icon-muted outline-none transition-colors before:absolute before:-inset-1.5 hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </button>
                </DialogPrimitive.Close>
              )}
            </header>
          ) : (
            <DialogPrimitive.Title className="sr-only">Dialog</DialogPrimitive.Title>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 text-[13px] text-secondary">
            {children}
          </div>
          {footer && (
            <footer className="flex items-center justify-end gap-2 border-t border-border-soft bg-surface-hover px-4 py-3">
              {footer}
            </footer>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  title?: string;
  description?: string;
  side?: SheetSide;
  width?: number;
  children: React.ReactNode;
  footer?: React.ReactNode;
  hideClose?: boolean;
  dismissible?: boolean;
  className?: string;
}

export function Sheet({
  open,
  onClose,
  ariaLabel,
  title,
  description,
  side = "right",
  width = 480,
  children,
  footer,
  hideClose,
  dismissible = true,
  className,
}: SheetProps) {
  const isLeft = side === "left";
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && dismissible) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:duration-250 data-[state=closed]:duration-180 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          aria-label={ariaLabel}
          aria-modal="true"
          style={{ width }}
          onPointerDownOutside={(event) => {
            if (!dismissible) event.preventDefault();
          }}
          onEscapeKeyDown={(event) => {
            if (!dismissible) event.preventDefault();
          }}
          className={cn(
            // shadow-elevated already carries the 1px ring anchor — no border
            // on top of it (§14: never double a border with a ring shadow).
            "fixed top-0 z-50 flex h-full max-h-[100dvh] max-w-[100vw] flex-col bg-surface shadow-elevated outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            // §16: sheets travel on ease-panel — 250ms in, ~180ms out.
            "data-[state=open]:animate-in data-[state=closed]:animate-out ease-panel data-[state=open]:duration-250 data-[state=closed]:duration-180 motion-reduce:animate-none",
            isLeft
              ? "left-0 data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left"
              : "right-0 data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
            className,
          )}
        >
          {title ? (
            <header className="flex items-start gap-3 border-b border-border-soft px-4 py-3">
              <div className="min-w-0 flex-1">
                <DialogPrimitive.Title className="text-balance text-[14px] font-semibold text-primary">
                  {title}
                </DialogPrimitive.Title>
                {description && (
                  <DialogPrimitive.Description className="mt-0.5 text-pretty text-[12px] text-secondary">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              {!hideClose && (
                <DialogPrimitive.Close asChild>
                  <button
                    type="button"
                    aria-label="Close"
                    className="relative inline-grid h-7 w-7 shrink-0 place-items-center rounded-full text-icon-muted outline-none transition-colors before:absolute before:-inset-1.5 hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </button>
                </DialogPrimitive.Close>
              )}
            </header>
          ) : (
            <DialogPrimitive.Title className="sr-only">Panel</DialogPrimitive.Title>
          )}
          <div className="flex-1 overflow-y-auto px-4 py-4 text-[13px] text-secondary">
            {children}
          </div>
          {footer && (
            <footer className="flex items-center justify-end gap-2 border-t border-border-soft bg-surface-hover px-4 py-3">
              {footer}
            </footer>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
