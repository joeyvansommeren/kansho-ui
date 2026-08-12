"use client";

import * as React from "react";
import {
  Activity,
  Boxes,
  Cpu,
  FileText,
  GitBranch,
  KeyRound,
  ListChecks,
  Pause,
  PlayCircle,
  Settings,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { CommandPalette } from "@/components/shell/command-palette";

export default function Page() {
  const [open, setOpen] = React.useState(true);
  return (
    <PlaygroundShell
      title="Command palette"
      description="Global keyboard surface — type a command, jump to a route, or trigger an action. Grouped, fuzzy, and shipped with platform-aware shortcut hints."
      breadcrumb={[{ label: "Command palette" }]}
    >
      <Section title="Launcher" hint="Cmd/Ctrl + K">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setOpen(true)}>Open palette</Button>
          <span className="text-[12px] text-tertiary">
            Press <kbd className="rounded border border-border-soft bg-surface px-1 text-[10px]">esc</kbd> to dismiss.
          </span>
        </div>
      </Section>
      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        items={[
          { id: "missions", group: "Jump to", label: "Missions", description: "View all missions", icon: ListChecks, shortcut: "G M" },
          { id: "fleet", group: "Jump to", label: "Fleet", description: "Browse running agents", icon: Boxes, shortcut: "G F" },
          { id: "inbox", group: "Jump to", label: "Inbox", description: "Approvals queue", icon: Activity, shortcut: "G I" },
          { id: "docs", group: "Jump to", label: "Docs", icon: FileText },
          { id: "new-run", group: "Actions", label: "Start new run", description: "Launch a new mission", icon: PlayCircle, shortcut: "⌘N" },
          { id: "pause-all", group: "Actions", label: "Pause all runs", icon: Pause, shortcut: "⌘P" },
          { id: "branch", group: "Actions", label: "Branch this session", icon: GitBranch, shortcut: "⌘B" },
          { id: "skills", group: "Actions", label: "Manage skills", icon: Sparkles },
          { id: "secrets", group: "Settings", label: "Secrets", description: "Rotate or revoke", icon: KeyRound },
          { id: "preferences", group: "Settings", label: "Preferences", icon: Settings },
          { id: "process", group: "Operate", label: "Open process inspector", icon: Cpu, shortcut: "⌘I" },
        ]}
      />
    </PlaygroundShell>
  );
}
