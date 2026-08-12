"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import { RuntimeTerminalPanel } from "@/components/workspace/runtime-terminal-panel";
import {
  DEMO_TERMINAL_HISTORY,
  DEMO_TERMINAL_LINES,
} from "@/components/workspace/workspace-demo-data";

function RetryDemo() {
  const [running, setRunning] = React.useState(false);

  return (
    <div className="max-w-[420px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
      <RuntimeTerminalPanel
        lines={DEMO_TERMINAL_LINES}
        history={DEMO_TERMINAL_HISTORY}
        running={running}
        onRetry={() => setRunning(true)}
        onStop={() => setRunning(false)}
      />
      <p className="border-t border-border-soft px-3 py-2 text-[11px] text-tertiary">
        Demo state: {running ? "running" : "idle"}
      </p>
    </div>
  );
}

function StopDemo() {
  const [running, setRunning] = React.useState(true);

  return (
    <div className="max-w-[420px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
      <RuntimeTerminalPanel
        lines={DEMO_TERMINAL_LINES.slice(0, 2)}
        history={DEMO_TERMINAL_HISTORY}
        prompt="~/agent-platform"
        running={running}
        onRetry={() => setRunning(true)}
        onStop={() => setRunning(false)}
      />
      <p className="border-t border-border-soft px-3 py-2 text-[11px] text-tertiary">
        Demo state: {running ? "running" : "idle"}
      </p>
    </div>
  );
}

export default function Page() {
  return (
    <PlaygroundShell
      title="Runtime terminal panel"
      description="Terminal-tab content: shell output (via the sandbox Terminal), recent command history, and stop/retry controls. Reuses the existing Terminal component."
      breadcrumb={[{ label: "Runtime terminal panel" }]}
    >
      <Section title="Idle — Retry available">
        <RetryDemo />
      </Section>

      <Section title="Running — Stop available">
        <StopDemo />
      </Section>

      <Section title="Empty">
        <div className="h-[200px] max-w-[420px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <RuntimeTerminalPanel />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Set running with onStop while a command is in flight — Stop appears only when that callback is supplied.",
            "When idle, wire onRetry so the operator can re-run the last command.",
            "Pass prompt with the cwd so the input row reads in context.",
          ]}
          donts={[
            "Use it as a scrollback for finished builds — use the log table.",
          ]}
          whenToUse="A live command surface inside a workspace's runtime panel."
          whenNotToUse="Read-only log output — reach for the log table."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus to Stop or Retry when its matching callback is supplied." },
            { keys: ["Enter", "Space"], action: "Activate the available callback-gated action." },
          ]}
          announces={[
            "With matching callbacks, the control swaps between Stop and Retry with the running state; otherwise no action is rendered.",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "lines", type: "TerminalLine[]", description: "Output lines to render." },
            { prop: "prompt", type: "string", description: "When set, shows the prompt row with this cwd." },
            { prop: "history", type: "string[]", description: "Recent commands, newest last." },
            { prop: "running", type: "boolean", default: "false", description: "Selects the matching callback action: Stop when running with onStop, or Retry when idle with onRetry; otherwise no action renders." },
            { prop: "onStop", type: "() => void", description: "Fires from the Stop control while running." },
            { prop: "onRetry", type: "() => void", description: "Fires from the Retry control while idle." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
