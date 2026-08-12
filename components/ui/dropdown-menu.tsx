"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

const Root = DropdownMenuPrimitive.Root;
const Trigger = DropdownMenuPrimitive.Trigger;
const Group = DropdownMenuPrimitive.Group;
const Sub = DropdownMenuPrimitive.Sub;
const RadioGroup = DropdownMenuPrimitive.RadioGroup;

function Content({
  className,
  sideOffset = 6,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content> & {
  ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.Content>>;
}) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        className={cn(
          "z-50 min-w-[220px] overflow-hidden rounded-lg bg-surface p-1 text-[13px] text-primary shadow-elevated",
          "origin-(--radix-dropdown-menu-content-transform-origin) duration-150 ease-out-quint",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-100",
          "motion-reduce:animate-none!",
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}
Content.displayName = DropdownMenuPrimitive.Content.displayName;

function SubContent({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent> & {
  ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.SubContent>>;
}) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        ref={ref}
        className={cn(
          "z-50 min-w-[190px] overflow-hidden rounded-lg bg-surface p-1 text-[13px] text-primary shadow-elevated",
          "origin-(--radix-dropdown-menu-content-transform-origin) duration-150 ease-out-quint",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-100",
          "motion-reduce:animate-none!",
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}
SubContent.displayName = DropdownMenuPrimitive.SubContent.displayName;

function Item({
  className,
  inset,
  destructive,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean;
  destructive?: boolean;
  ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.Item>>;
}) {
  return (
    <DropdownMenuPrimitive.Item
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
Item.displayName = DropdownMenuPrimitive.Item.displayName;

function CheckboxItem({
  className,
  children,
  checked,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem> & {
  ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>>;
}) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      ref={ref}
      checked={checked}
      className={cn(
        "relative flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 pl-7 text-secondary outline-none data-[highlighted]:bg-surface-hover data-[highlighted]:text-primary data-[disabled]:pointer-events-none data-[disabled]:text-disabled",
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 grid h-3.5 w-3.5 place-items-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <Check className="h-3.5 w-3.5" strokeWidth={2} />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  );
}
CheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName;

function RadioItem({
  className,
  children,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem> & {
  ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.RadioItem>>;
}) {
  return (
    <DropdownMenuPrimitive.RadioItem
      ref={ref}
      className={cn(
        "relative flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 pl-7 text-secondary outline-none data-[highlighted]:bg-surface-hover data-[highlighted]:text-primary data-[disabled]:pointer-events-none data-[disabled]:text-disabled",
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 grid h-3.5 w-3.5 place-items-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <Circle className="h-2 w-2 fill-current" strokeWidth={0} />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  );
}
RadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

function Label({
  className,
  inset,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean;
  ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.Label>>;
}) {
  return (
    <DropdownMenuPrimitive.Label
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
Label.displayName = DropdownMenuPrimitive.Label.displayName;

function Separator({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator> & {
  ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.Separator>>;
}) {
  return (
    <DropdownMenuPrimitive.Separator
      ref={ref}
      className={cn("-mx-1 my-1 h-px bg-border-soft", className)}
      {...props}
    />
  );
}
Separator.displayName = DropdownMenuPrimitive.Separator.displayName;

function SubTrigger({
  className,
  inset,
  children,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean;
  ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>>;
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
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
    </DropdownMenuPrimitive.SubTrigger>
  );
}
SubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName;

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

export const DropdownMenu = {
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
