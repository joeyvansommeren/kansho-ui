"use client";

import * as React from "react";
import { GitPullRequest } from "lucide-react";
import { DemoShell } from "@/components/playground/demo-shell";
import { AgentSessionsSidebar } from "@/components/workspace/agent-sessions-sidebar";
import { WorkspaceChatHeader } from "@/components/workspace/workspace-chat-header";
import { ComposeWithFooter } from "@/components/workspace/compose-with-footer";
import {
  RuntimePanelTabs,
  type RuntimeTab,
} from "@/components/workspace/runtime-panel-tabs";
import { RuntimeProcessList } from "@/components/workspace/runtime-process-list";
import { RuntimeFilesContextList } from "@/components/workspace/runtime-files-context-list";
import { RuntimeTerminalPanel } from "@/components/workspace/runtime-terminal-panel";
import { MessageBubble } from "@/components/agent/message-bubble";
import { MarkdownBlock } from "@/components/agent/markdown-block";
import { ToolCallCard } from "@/components/agent/tool-call-card";
import { ThinkingProcess } from "@/components/agent/thinking-process";
import { GeneratedFileCard } from "@/components/sandbox/generated-file-card";
import {
  DEMO_ACTIVE_PROCESSES,
  DEMO_ARTIFACTS,
  DEMO_COMPLETED_RUNS,
  DEMO_CONTEXT_SOURCES,
  DEMO_FILES_ACCESSED,
  DEMO_LAST_TURN_CHANGES,
  DEMO_MEMORY_RETRIEVED,
  DEMO_REVIEW,
  DEMO_SESSIONS,
  DEMO_TERMINAL_HISTORY,
  DEMO_TERMINAL_LINES,
} from "@/components/workspace/workspace-demo-data";

export default function Page() {
  const [selected, setSelected] = React.useState("s-001");
  const [runtimeOpen, setRuntimeOpen] = React.useState(true);
  const [tab, setTab] = React.useState<RuntimeTab>("processes");
  const [compose, setCompose] = React.useState("");

  return (
    <DemoShell
      active="agents"
      breadcrumb={[{ label: "Agents" }, { label: "Workspace" }]}
      wide
    >
      <div className="overflow-hidden rounded-xl border border-border-soft bg-canvas">
        <div className="flex h-[680px]">
          {/* Left rail — sessions */}
          <AgentSessionsSidebar
            sessions={DEMO_SESSIONS}
            selectedId={selected}
            onSelect={(s) => setSelected(s.id)}
            className="hidden shrink-0 md:flex"
          />

          {/* Center — chat + transcript */}
          <div className="flex min-w-0 flex-1 flex-col">
            <WorkspaceChatHeader
              title="Compact the audit log writer"
              workspace="agent-platform · audit/compaction"
              icon={GitPullRequest}
              runtimeOpen={runtimeOpen}
              onToggleRuntime={() => setRuntimeOpen((v) => !v)}
            />

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
              <div className="mx-auto flex max-w-[680px] flex-col gap-4">
                <MessageBubble role="user" timestamp="14:01">
                  <p className="text-[13px] text-primary">
                    The audit log writer is hammering the WAL. Can you batch the
                    writes and drop the legacy single-row path?
                  </p>
                </MessageBubble>

                <MessageBubble role="assistant" author="claude-opus-4-7" timestamp="14:01" status="sent">
                  <ThinkingProcess
                    status="complete"
                    durationLabel="Thought for 6s"
                    summary="Checked the project memory for the WAL batching rule, read the writer, then replaced the single-row path with a batched flush."
                    steps={[
                      {
                        id: "mem",
                        title: "Retrieved memory",
                        kind: "memory",
                        status: "complete",
                        detail: "Audit writes must batch in groups of 100.",
                      },
                      {
                        id: "read",
                        title: "Read src/audit/writer.ts",
                        kind: "reading",
                        status: "complete",
                      },
                      {
                        id: "patch",
                        title: "Applied batched flush",
                        kind: "tool",
                        status: "complete",
                        elapsed: "1.8s",
                      },
                    ]}
                  />
                  <div className="mt-2">
                    <ToolCallCard
                      toolName="apply_patch"
                      status="success"
                      durationMs={1840}
                      input={{ file: "src/audit/writer.ts", batch_size: 100 }}
                      output={{ changed: 3, added: 96, removed: 222 }}
                    />
                  </div>
                  <MarkdownBlock className="mt-2">
                    <p>
                      Done. The writer now buffers rows and flushes in batches of
                      100, matching the WAL limit recorded in the project memory.
                      I removed the legacy single-row path entirely.
                    </p>
                    <ul>
                      <li><code>flushBatch()</code> replaces the per-row write.</li>
                      <li>The legacy <code>writeOne()</code> path is deleted.</li>
                      <li>Tests pass — see the terminal in the runtime panel.</li>
                    </ul>
                  </MarkdownBlock>
                  <div className="mt-2">
                    <GeneratedFileCard
                      name="bench-report.md"
                      path="reports/bench-report.md"
                      status="ready"
                      size="3.2 KB"
                    />
                  </div>
                </MessageBubble>
              </div>
            </div>

            {/* Compose anchored bottom, not full-width on wide screens */}
            <div className="border-t border-border-soft px-5 py-3">
              <div className="mx-auto max-w-[680px]">
                <ComposeWithFooter
                  value={compose}
                  onChange={setCompose}
                  onSubmit={() => setCompose("")}
                  state={compose.length > 0 ? "typing" : "idle"}
                  model="opus-4.7"
                  skill="plan"
                  placeholder="Ask a follow-up…"
                  project="agent-platform"
                  branch="audit/compaction"
                  backgroundProcesses={1}
                />
              </div>
            </div>
          </div>

          {/* Right rail — runtime panel */}
          <RuntimePanelTabs
            collapsed={!runtimeOpen}
            onExpand={(t) => {
              setTab(t);
              setRuntimeOpen(true);
            }}
            value={tab}
            onValueChange={setTab}
            className={runtimeOpen ? "hidden w-80 shrink-0 lg:flex" : "shrink-0"}
            processes={
              <RuntimeProcessList
                lastTurnChanges={DEMO_LAST_TURN_CHANGES}
                activeProcesses={DEMO_ACTIVE_PROCESSES}
                completedRuns={DEMO_COMPLETED_RUNS}
                review={DEMO_REVIEW}
              />
            }
            files={
              <RuntimeFilesContextList
                filesAccessed={DEMO_FILES_ACCESSED}
                contextSources={DEMO_CONTEXT_SOURCES}
                memoryRetrieved={DEMO_MEMORY_RETRIEVED}
                artifacts={DEMO_ARTIFACTS}
              />
            }
            terminal={
              <RuntimeTerminalPanel
                lines={DEMO_TERMINAL_LINES}
                history={DEMO_TERMINAL_HISTORY}
              />
            }
          />
        </div>
      </div>
    </DemoShell>
  );
}
