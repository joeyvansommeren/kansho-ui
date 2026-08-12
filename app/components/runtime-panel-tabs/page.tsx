"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  RuntimePanelTabs,
  type RuntimeTab,
} from "@/components/workspace/runtime-panel-tabs";
import { RuntimeProcessList } from "@/components/workspace/runtime-process-list";
import { RuntimeFilesContextList } from "@/components/workspace/runtime-files-context-list";
import { RuntimeTerminalPanel } from "@/components/workspace/runtime-terminal-panel";
import {
  DEMO_ACTIVE_PROCESSES,
  DEMO_ARTIFACTS,
  DEMO_COMPLETED_RUNS,
  DEMO_CONTEXT_SOURCES,
  DEMO_FILES_ACCESSED,
  DEMO_LAST_TURN_CHANGES,
  DEMO_MEMORY_RETRIEVED,
  DEMO_REVIEW,
  DEMO_TERMINAL_HISTORY,
  DEMO_TERMINAL_LINES,
} from "@/components/workspace/workspace-demo-data";

export default function Page() {
  const [collapsed, setCollapsed] = React.useState(false);
  const [tab, setTab] = React.useState<RuntimeTab>("processes");
  const [inspectorTab, setInspectorTab] = React.useState("review");

  const processes = (
    <RuntimeProcessList
      lastTurnChanges={DEMO_LAST_TURN_CHANGES}
      activeProcesses={DEMO_ACTIVE_PROCESSES}
      completedRuns={DEMO_COMPLETED_RUNS}
      review={DEMO_REVIEW}
    />
  );
  const files = (
    <RuntimeFilesContextList
      filesAccessed={DEMO_FILES_ACCESSED}
      contextSources={DEMO_CONTEXT_SOURCES}
      memoryRetrieved={DEMO_MEMORY_RETRIEVED}
      artifacts={DEMO_ARTIFACTS}
    />
  );
  const terminal = (
    <RuntimeTerminalPanel
      lines={DEMO_TERMINAL_LINES}
      history={DEMO_TERMINAL_HISTORY}
      prompt="~/agent-platform"
    />
  );

  return (
    <PlaygroundShell
      title="Runtime panel tabs"
      description="The right-rail container with Processes / Files & context / Terminal tabs (Radix Tabs for keyboard a11y). Collapses to an icon-only rail; clicking an icon re-expands to that tab."
      breadcrumb={[{ label: "Runtime panel tabs" }]}
    >
      <Section title="Tabbed panel" hint="Arrow keys move between tabs">
        <div className="h-[520px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <RuntimePanelTabs
            value={tab}
            onValueChange={setTab}
            processes={processes}
            files={files}
            terminal={terminal}
            className="h-full"
          />
        </div>
      </Section>

      <Section
        title="Custom tabs"
        hint="Text-label tabs via the tabs prop — e.g. the IDE inspector"
      >
        <div className="h-[300px] overflow-hidden rounded-xl border border-border-soft bg-canvas">
          <RuntimePanelTabs
            value={inspectorTab}
            onValueChange={setInspectorTab}
            tabs={[
              {
                id: "review",
                label: "Review",
                content: (
                  <div className="p-4 text-[13px] text-tertiary">
                    Changed files grouped by directory.
                  </div>
                ),
              },
              {
                id: "files",
                label: "Files",
                content: (
                  <div className="p-4 text-[13px] text-tertiary">
                    Read-only project tree.
                  </div>
                ),
              },
              {
                id: "run",
                label: "Run",
                content: (
                  <div className="p-4 text-[13px] text-tertiary">
                    Run details, timeline, and permissions.
                  </div>
                ),
              },
            ]}
            className="h-full"
          />
        </div>
      </Section>

      <Section title="Collapsed to icons" hint="Click an icon to expand to that tab">
        <div className="flex h-[200px] gap-3">
          <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
            <RuntimePanelTabs
              collapsed={collapsed}
              onExpand={(t) => {
                setTab(t);
                setCollapsed(false);
              }}
              processes={processes}
              files={files}
              terminal={terminal}
              className="h-full"
            />
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="h-7 self-start rounded-md border border-border-soft bg-surface px-2.5 text-[12px] font-medium text-secondary hover:bg-surface-hover hover:text-primary"
          >
            {collapsed ? "Expand" : "Collapse"}
          </button>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
