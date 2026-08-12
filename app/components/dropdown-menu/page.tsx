"use client";

import * as React from "react";
import {
  Archive,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Filter,
  MoreHorizontal,
  Settings2,
  ShieldAlert,
  Star,
  Trash2,
  UserPlus,
} from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";

function TriggerButton({
  children,
  variant = "secondary",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <Button variant={variant} size="sm">
      {children}
      <ChevronDown className="h-3.5 w-3.5 text-tertiary" strokeWidth={1.8} />
    </Button>
  );
}

export default function DropdownMenuPage() {
  const [showResolved, setShowResolved] = React.useState(true);
  const [showCost, setShowCost] = React.useState(false);
  const [density, setDensity] = React.useState("comfortable");

  return (
    <PlaygroundShell
      title="Dropdown Menu"
      description="Button-triggered menus for primary or secondary actions. Built on Radix; supports grouped actions, submenus, checkbox and radio items, shortcut labels, disabled and destructive entries."
      breadcrumb={[{ label: "Dropdown menu" }]}
    >
      <Section title="Grouped actions" hint="Default trigger and item layout">
        <div className="flex flex-wrap gap-3">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <TriggerButton>Run actions</TriggerButton>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="start">
              <DropdownMenu.Item>
                <Copy className="h-3.5 w-3.5" />
                Copy run id
                <DropdownMenu.Shortcut>⌘C</DropdownMenu.Shortcut>
              </DropdownMenu.Item>
              <DropdownMenu.Item>
                <ExternalLink className="h-3.5 w-3.5" />
                Open run
                <DropdownMenu.Shortcut>↵</DropdownMenu.Shortcut>
              </DropdownMenu.Item>
              <DropdownMenu.Separator />
              <DropdownMenu.Item>
                <Archive className="h-3.5 w-3.5" />
                Archive
              </DropdownMenu.Item>
              <DropdownMenu.Item disabled>
                <FileText className="h-3.5 w-3.5" />
                Export log
              </DropdownMenu.Item>
              <DropdownMenu.Separator />
              <DropdownMenu.Item destructive>
                <Trash2 className="h-3.5 w-3.5" />
                Delete run
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button variant="ghost" size="sm" aria-label="More">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="end">
              <DropdownMenu.Label>Quick actions</DropdownMenu.Label>
              <DropdownMenu.Item>
                <Star className="h-3.5 w-3.5" />
                Pin
              </DropdownMenu.Item>
              <DropdownMenu.Item>
                <UserPlus className="h-3.5 w-3.5" />
                Assign reviewer
              </DropdownMenu.Item>
              <DropdownMenu.Separator />
              <DropdownMenu.Item destructive>
                <Trash2 className="h-3.5 w-3.5" />
                Remove from queue
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </div>
      </Section>

      <Section title="Submenus" hint="Nested choices stay tucked away">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <TriggerButton>Move to…</TriggerButton>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="start">
            <DropdownMenu.Item>
              <Star className="h-3.5 w-3.5" />
              Pin to top
            </DropdownMenu.Item>
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger>
                <ShieldAlert className="h-3.5 w-3.5" />
                Change scope
              </DropdownMenu.SubTrigger>
              <DropdownMenu.SubContent>
                <DropdownMenu.Item>Read-only</DropdownMenu.Item>
                <DropdownMenu.Item>Workspace write</DropdownMenu.Item>
                <DropdownMenu.Item disabled>Secrets write</DropdownMenu.Item>
              </DropdownMenu.SubContent>
            </DropdownMenu.Sub>
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger inset>Move to</DropdownMenu.SubTrigger>
              <DropdownMenu.SubContent>
                <DropdownMenu.Item>Today</DropdownMenu.Item>
                <DropdownMenu.Item>This week</DropdownMenu.Item>
                <DropdownMenu.Item>Backlog</DropdownMenu.Item>
              </DropdownMenu.SubContent>
            </DropdownMenu.Sub>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </Section>

      <Section title="Checkbox and radio items" hint="Persistent view options">
        <div className="flex flex-wrap gap-3">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <TriggerButton>
                <Filter className="h-3.5 w-3.5" />
                Filters
              </TriggerButton>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="start">
              <DropdownMenu.Label>Visibility</DropdownMenu.Label>
              <DropdownMenu.CheckboxItem
                checked={showResolved}
                onCheckedChange={setShowResolved}
              >
                Show resolved steps
              </DropdownMenu.CheckboxItem>
              <DropdownMenu.CheckboxItem
                checked={showCost}
                onCheckedChange={setShowCost}
              >
                Show cost column
              </DropdownMenu.CheckboxItem>
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <TriggerButton>
                <Settings2 className="h-3.5 w-3.5" />
                Density
              </TriggerButton>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="start">
              <DropdownMenu.Label>Row density</DropdownMenu.Label>
              <DropdownMenu.RadioGroup value={density} onValueChange={setDensity}>
                <DropdownMenu.RadioItem value="comfortable">
                  Comfortable
                </DropdownMenu.RadioItem>
                <DropdownMenu.RadioItem value="compact">
                  Compact
                </DropdownMenu.RadioItem>
                <DropdownMenu.RadioItem value="dense">
                  Dense
                </DropdownMenu.RadioItem>
              </DropdownMenu.RadioGroup>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </div>
      </Section>

      <Section title="Static reference" hint="Open state styling">
        <div className="max-w-[240px] rounded-md border border-border-default bg-surface p-1 shadow-lg">
          <div className="flex h-8 items-center gap-2 rounded bg-surface-hover px-2 text-[13px] text-primary">
            <Copy className="h-3.5 w-3.5" />
            Copy run id
            <span className="ml-auto font-mono text-[11px] text-tertiary">⌘C</span>
          </div>
          <div className="flex h-8 items-center gap-2 rounded px-2 text-[13px] text-disabled">
            <FileText className="h-3.5 w-3.5" />
            Export log
          </div>
          <div className="-mx-1 my-1 h-px bg-border-soft" />
          <div className="flex h-8 items-center gap-2 rounded px-2 text-[13px] text-danger-strong">
            <Trash2 className="h-3.5 w-3.5" />
            Delete run
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
