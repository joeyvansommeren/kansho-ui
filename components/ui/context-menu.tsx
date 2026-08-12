"use client";

import * as React from "react";
import * as ContextMenuPrimitive from "@radix-ui/react-context-menu";
import { Check, ChevronRight, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

const Root = ContextMenuPrimitive.Root;
const Trigger = ContextMenuPrimitive.Trigger;
const Group = ContextMenuPrimitive.Group;
const Sub = ContextMenuPrimitive.Sub;
const RadioGroup = ContextMenuPrimitive.RadioGroup;

function Content({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Content> & {
  ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.Content>>;
}) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Content
        ref={ref}
        className={cn(
          "z-50 min-w-[220px] overflow-hidden rounded-lg bg-surface p-1 text-[13px] text-primary shadow-elevated",
          "origin-(--radix-context-menu-content-transform-origin) duration-150 ease-out-quint",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-100",
          "motion-reduce:animate-none!",
          className,
        )}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  );
}
Content.displayName = ContextMenuPrimitive.Content.displayName;

function SubContent({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubContent> & {
  ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.SubContent>>;
}) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.SubContent
        ref={ref}
        className={cn(
          "z-50 min-w-[190px] overflow-hidden rounded-lg bg-surface p-1 text-[13px] text-primary shadow-elevated",
          "origin-(--radix-context-menu-content-transform-origin) duration-150 ease-out-quint",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-100",
          "motion-reduce:animate-none!",
          className,
        )}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  );
}
SubContent.displayName = ContextMenuPrimitive.SubContent.displayName;

function Item({
  className,
  inset,
  destructive,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item> & {
  inset?: boolean;
  destructive?: boolean;
  ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.Item>>;
}) {
  return (
    <ContextMenuPrimitive.Item
      ref={ref}
      className={cn(
        "relative flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 text-secondary outline-none data-[highlighted]:bg-surface-hover data-[highlighted]:text-primary data-[disabled]:pointer-events-none data-[disabled]:text-disabled",
        inset && "pl-7",
        destructive &&
          "text-danger-strong data-[highlighted]:bg-danger-soft data-[highlighted]:text-danger-strong",
        className,
      )}
      {...props}
    />
  );
}
Item.displayName = ContextMenuPrimitive.Item.displayName;

function CheckboxItem({
  className,
  children,
  checked,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.CheckboxItem> & {
  ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.CheckboxItem>>;
}) {
  return (
    <ContextMenuPrimitive.CheckboxItem
      ref={ref}
      checked={checked}
      className={cn(
        "relative flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 pl-7 text-secondary outline-none data-[highlighted]:bg-surface-hover data-[highlighted]:text-primary data-[disabled]:pointer-events-none data-[disabled]:text-disabled",
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 grid h-3.5 w-3.5 place-items-center">
        <ContextMenuPrimitive.ItemIndicator>
          <Check className="h-3.5 w-3.5" strokeWidth={2} />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  );
}
CheckboxItem.displayName = ContextMenuPrimitive.CheckboxItem.displayName;

function RadioItem({
  className,
  children,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.RadioItem> & {
  ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.RadioItem>>;
}) {
  return (
    <ContextMenuPrimitive.RadioItem
      ref={ref}
      className={cn(
        "relative flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 pl-7 text-secondary outline-none data-[highlighted]:bg-surface-hover data-[highlighted]:text-primary data-[disabled]:pointer-events-none data-[disabled]:text-disabled",
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 grid h-3.5 w-3.5 place-items-center">
        <ContextMenuPrimitive.ItemIndicator>
          <Circle className="h-2 w-2 fill-current" strokeWidth={0} />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  );
}
RadioItem.displayName = ContextMenuPrimitive.RadioItem.displayName;

function Label({
  className,
  inset,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Label> & {
  inset?: boolean;
  ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.Label>>;
}) {
  return (
    <ContextMenuPrimitive.Label
      ref={ref}
      className={cn(
        "px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-tertiary",
        inset && "pl-7",
        className,
      )}
      {...props}
    />
  );
}
Label.displayName = ContextMenuPrimitive.Label.displayName;

function Separator({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Separator> & {
  ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.Separator>>;
}) {
  return (
    <ContextMenuPrimitive.Separator
      ref={ref}
      className={cn("-mx-1 my-1 h-px bg-border-soft", className)}
      {...props}
    />
  );
}
Separator.displayName = ContextMenuPrimitive.Separator.displayName;

function SubTrigger({
  className,
  inset,
  children,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubTrigger> & {
  inset?: boolean;
  ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.SubTrigger>>;
}) {
  return (
    <ContextMenuPrimitive.SubTrigger
      ref={ref}
      className={cn(
        "flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 text-secondary outline-none data-[highlighted]:bg-surface-hover data-[highlighted]:text-primary data-[state=open]:bg-surface-hover data-[state=open]:text-primary",
        inset && "pl-7",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto h-3.5 w-3.5 text-tertiary" strokeWidth={1.8} />
    </ContextMenuPrimitive.SubTrigger>
  );
}
SubTrigger.displayName = ContextMenuPrimitive.SubTrigger.displayName;

function Shortcut({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("ml-auto text-[11px] text-tertiary", className)}>
      {children}
    </span>
  );
}

export const ContextMenu = {
  Root,
  Trigger,
  Content,
  Item,
  CheckboxItem,
  RadioItem,
  RadioGroup,
  Group,
  Label,
  Separator,
  Shortcut,
  Sub,
  SubTrigger,
  SubContent,
};
