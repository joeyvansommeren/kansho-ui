"use client";

import * as React from "react";
import { GitPullRequest } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import { WorkspaceChatHeader } from "@/components/workspace/workspace-chat-header";

export default function Page() {
  const [runtimeOpen, setRuntimeOpen] = React.useState(true);
  return (
    <PlaygroundShell
      title="Workspace chat header"
      description="Center-pane header for an active session: workspace glyph, session title and project, a runtime-panel toggle, and an overflow menu."
      breadcrumb={[{ label: "Workspace chat header" }]}
    >
      <Section
        title="Default"
        hint="Runtime toggle is live; menu mutations are showcase-only preview callbacks"
      >
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <WorkspaceChatHeader
            title="Compact the audit log writer"
            workspace="agent-platform · audit/compaction"
            icon={GitPullRequest}
            runtimeOpen={runtimeOpen}
            onToggleRuntime={() => setRuntimeOpen((v) => !v)}
            // Showcase-only handlers so the overflow menu renders in the docs.
            onShare={() => {}}
            onDuplicate={() => {}}
            onArchive={() => {}}
            onDelete={() => {}}
          />
        </div>
      </Section>

      <Section title="Without runtime toggle">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <WorkspaceChatHeader
            title="Draft the onboarding email"
            workspace="growth"
          />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Wire only the menu actions this session supports — each item hides without a handler.",
            "Pass onToggleRuntime and runtimeOpen to drive the panel toggle icon.",
          ]}
          donts={[
            "Show the options menu when no actions are wired — it hides entirely.",
          ]}
          whenToUse="The header of a workspace chat, above the message stream."
          whenNotToUse="A launcher list header — use the session overview header."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus to the runtime toggle and the session-options menu." },
            { keys: ["Enter", "Space"], action: "Open the options menu or toggle the runtime panel." },
            { keys: "Arrow keys", action: "Move between items in the open menu." },
            { keys: "Escape", action: "Close the open menu." },
          ]}
          announces={[
            "The runtime toggle's label reflects Show / Hide runtime panel.",
            "The options trigger carries aria-label \"Session options\".",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "title", type: "string", required: true, description: "Session or thread title." },
            { prop: "workspace", type: "string", description: "Workspace label beside the title." },
            { prop: "icon", type: "LucideIcon", description: "Leading workspace glyph." },
            { prop: "onToggleRuntime", type: "() => void", description: "Toggles the runtime panel; shows the panel icon when set." },
            { prop: "runtimeOpen", type: "boolean", description: "Whether the runtime panel is open (drives the toggle icon)." },
            { prop: "onShare / onDuplicate / onArchive / onDelete", type: "() => void", description: "Session-options menu actions; each item renders only when wired." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
