"use client";

import * as React from "react";
import {
  Archive,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  MoreHorizontal,
  ShieldAlert,
  Star,
  Trash2,
} from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { ContextMenu } from "@/components/ui/context-menu";

function MenuSurface({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>
        <div className="flex min-h-[148px] cursor-default flex-col justify-between rounded-lg border border-border-soft bg-surface p-4 transition-colors hover:bg-surface-hover">
          <div>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[13px] font-semibold text-primary">{title}</h3>
              <MoreHorizontal className="h-4 w-4 text-tertiary" strokeWidth={1.8} />
            </div>
            <p className="mt-1 max-w-[34ch] text-[12px] leading-[17px] text-secondary">
              {description}
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2 text-[11px] text-tertiary">
            <span className="rounded-full bg-surface-muted px-2 py-0.5">run-1042</span>
            <span>2 files changed</span>
          </div>
        </div>
      </ContextMenu.Trigger>
      {children}
    </ContextMenu.Root>
  );
}

export default function ContextMenuPage() {
  const [showResolved, setShowResolved] = React.useState(true);
  const [density, setDensity] = React.useState("comfortable");

  return (
    <PlaygroundShell
      title="Context Menu"
      description="Right-click menu for dense secondary actions, grouped commands, nested choices, shortcuts, disabled actions, and checked items."
      breadcrumb={[{ label: "Context Menu" }]}
    >
      <Section title="Menu patterns">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <MenuSurface
            title="Grouped actions"
            description="Agent output card with file and run actions."
          >
            <ContextMenu.Content>
              <ContextMenu.Item>
                <Copy className="h-3.5 w-3.5" />
                Copy summary
                <ContextMenu.Shortcut>⌘C</ContextMenu.Shortcut>
              </ContextMenu.Item>
              <ContextMenu.Item>
                <ExternalLink className="h-3.5 w-3.5" />
                Open run
                <ContextMenu.Shortcut>↵</ContextMenu.Shortcut>
              </ContextMenu.Item>
              <ContextMenu.Separator />
              <ContextMenu.Item>
                <Archive className="h-3.5 w-3.5" />
                Archive
              </ContextMenu.Item>
              <ContextMenu.Item disabled>
                <FileText className="h-3.5 w-3.5" />
                Export log
              </ContextMenu.Item>
              <ContextMenu.Separator />
              <ContextMenu.Item destructive>
                <Trash2 className="h-3.5 w-3.5" />
                Delete run
              </ContextMenu.Item>
            </ContextMenu.Content>
          </MenuSurface>

          <MenuSurface
            title="Nested actions"
            description="Secondary commands stay tucked away until needed."
          >
            <ContextMenu.Content>
              <ContextMenu.Item>
                <Star className="h-3.5 w-3.5" />
                Pin to top
              </ContextMenu.Item>
              <ContextMenu.Sub>
                <ContextMenu.SubTrigger>
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Change scope
                </ContextMenu.SubTrigger>
                <ContextMenu.SubContent>
                  <ContextMenu.Item>Read-only</ContextMenu.Item>
                  <ContextMenu.Item>Workspace write</ContextMenu.Item>
                  <ContextMenu.Item disabled>Secrets write</ContextMenu.Item>
                </ContextMenu.SubContent>
              </ContextMenu.Sub>
              <ContextMenu.Sub>
                <ContextMenu.SubTrigger inset>Move to</ContextMenu.SubTrigger>
                <ContextMenu.SubContent>
                  <ContextMenu.Item>Today</ContextMenu.Item>
                  <ContextMenu.Item>This week</ContextMenu.Item>
                  <ContextMenu.Item>Backlog</ContextMenu.Item>
                </ContextMenu.SubContent>
              </ContextMenu.Sub>
            </ContextMenu.Content>
          </MenuSurface>

          <MenuSurface
            title="Checked items"
            description="Persistent menu state for view options."
          >
            <ContextMenu.Content>
              <ContextMenu.Label>Visibility</ContextMenu.Label>
              <ContextMenu.CheckboxItem
                checked={showResolved}
                onCheckedChange={setShowResolved}
              >
                Show resolved steps
              </ContextMenu.CheckboxItem>
              <ContextMenu.CheckboxItem checked>
                Show timestamps
              </ContextMenu.CheckboxItem>
              <ContextMenu.Separator />
              <ContextMenu.Label>Density</ContextMenu.Label>
              <ContextMenu.RadioGroup value={density} onValueChange={setDensity}>
                <ContextMenu.RadioItem value="comfortable">
                  Comfortable
                </ContextMenu.RadioItem>
                <ContextMenu.RadioItem value="compact">Compact</ContextMenu.RadioItem>
              </ContextMenu.RadioGroup>
            </ContextMenu.Content>
          </MenuSurface>
        </div>
      </Section>

      <Section title="Static reference" hint="Open state styling">
        <div className="max-w-[240px] rounded-md border border-border-default bg-surface p-1 shadow-lg">
          <div className="flex h-8 items-center gap-2 rounded bg-surface-hover px-2 text-[13px] text-primary">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark complete
            <span className="ml-auto font-mono text-[11px] text-tertiary">⌘↵</span>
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
