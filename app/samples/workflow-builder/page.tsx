"use client";

import * as React from "react";
import { Bot, Globe, MessageSquare, Wrench, Zap } from "lucide-react";
import { DemoShell } from "@/components/playground/demo-shell";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";
import { WorkflowNode } from "@/components/workflow/workflow-node";
import { WorkflowEdge } from "@/components/workflow/workflow-edge";
import { WorkflowConfigPanel, ConfigGroup } from "@/components/workflow/workflow-config-panel";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import { Toggle } from "@/components/ui/toggle";
import { Field } from "@/components/ui/field";

const NODE_W = 188;

// Node positions
const NODES = {
  trigger:   { x: 36,  y: 120 },
  planner:   { x: 300, y: 40  },
  searcher:  { x: 300, y: 200 },
  composer:  { x: 556, y: 120 },
  output:    { x: 756, y: 120 },
};

function midRight(n: { x: number; y: number }) {
  return { x: n.x + NODE_W, y: n.y + 60 };
}
function midLeft(n: { x: number; y: number }) {
  return { x: n.x, y: n.y + 60 };
}

export default function WorkflowBuilderPage() {
  // Default closed: the config panel is a viewport Sheet (slide-over), so it
  // would otherwise bleed past the inset card. Opens on node-click.
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("config");
  const [selectedNode, setSelectedNode] = React.useState("composer");
  const [streamEnabled, setStreamEnabled] = React.useState(true);
  const [compiling, setCompiling] = React.useState(false);

  function handleCompile() {
    setCompiling(true);
    setTimeout(() => setCompiling(false), 2000);
  }

  return (
    <DemoShell
      active="workflows"
      breadcrumb={[{ label: "Workflows" }, { label: "auth-refactor agent" }]}
      title="Workflow Builder — auth-refactor agent"
      wide
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-tertiary">auth-refactor-v3.yaml · 5 nodes</span>
        <div className="flex items-center gap-2">
          {compiling && <BrailleLoader name="orbit" live aria-label="Compiling…" />}
          <button
            type="button"
            onClick={handleCompile}
            className="rounded-md bg-accent px-3 py-1.5 text-[12px] font-medium text-white hover:bg-accent/90"
          >
            Compile & run
          </button>
        </div>
      </div>

      <div className="flex gap-4">
        {/* canvas */}
        <div className="min-w-0 flex-1">
          <WorkflowCanvas
            height={380}
            legend={<span className="rounded-md border border-border-soft bg-surface px-2 py-1 text-[10px] text-tertiary">auth-refactor-v3</span>}
            status={<span className="text-[10px] text-tertiary">{compiling ? "Compiling…" : "Ready"}</span>}
          >
            {/* edges first (behind nodes) */}
            <WorkflowEdge from={midRight(NODES.trigger)} to={midLeft(NODES.planner)} tone="active" animated label="trigger" arrow />
            <WorkflowEdge from={midRight(NODES.trigger)} to={midLeft(NODES.searcher)} tone="active" animated arrow />
            <WorkflowEdge from={midRight(NODES.planner)} to={midLeft(NODES.composer)} tone="idle" arrow />
            <WorkflowEdge from={midRight(NODES.searcher)} to={midLeft(NODES.composer)} tone="idle" arrow />
            <WorkflowEdge from={midRight(NODES.composer)} to={midLeft(NODES.output)} tone="success" arrow label="response" />

            {/* nodes */}
            <WorkflowNode
              title="Webhook trigger"
              type="trigger"
              icon={<Zap className="h-3.5 w-3.5" strokeWidth={1.8} />}
              description="POST /api/agent/run"
              status="success"
              width={NODE_W}
              x={NODES.trigger.x}
              y={NODES.trigger.y}
              outputs={[{ id: "o1", label: "payload", type: "data", connected: true }]}
              selected={selectedNode === "trigger"}
              onClick={() => { setSelectedNode("trigger"); setPanelOpen(true); }}
            />

            <WorkflowNode
              title="Planning agent"
              type="agent"
              icon={<Bot className="h-3.5 w-3.5" strokeWidth={1.8} />}
              description="Decompose objective into subtasks"
              status="success"
              width={NODE_W}
              x={NODES.planner.x}
              y={NODES.planner.y}
              inputs={[{ id: "i1", label: "payload", type: "data", connected: true }]}
              outputs={[{ id: "o2", label: "plan", type: "data", connected: true }]}
              selected={selectedNode === "planner"}
              onClick={() => { setSelectedNode("planner"); setPanelOpen(true); }}
            />

            <WorkflowNode
              title="Web search"
              type="tool"
              icon={<Globe className="h-3.5 w-3.5" strokeWidth={1.8} />}
              description="Brave Search API · 5 results"
              status="running"
              width={NODE_W}
              x={NODES.searcher.x}
              y={NODES.searcher.y}
              inputs={[{ id: "i2", label: "query", type: "data", connected: true }]}
              outputs={[{ id: "o3", label: "results", type: "data", connected: true }]}
              selected={selectedNode === "searcher"}
              onClick={() => { setSelectedNode("searcher"); setPanelOpen(true); }}
            />

            <WorkflowNode
              title="Composer agent"
              type="agent"
              icon={<MessageSquare className="h-3.5 w-3.5" strokeWidth={1.8} />}
              description="claude-sonnet-4-6 · responds to user"
              status="pending"
              width={NODE_W}
              x={NODES.composer.x}
              y={NODES.composer.y}
              inputs={[
                { id: "i3", label: "plan", type: "data", connected: true },
                { id: "i4", label: "sources", type: "data", connected: true },
              ]}
              outputs={[{ id: "o4", label: "response", type: "data", connected: true }]}
              selected={selectedNode === "composer"}
              onClick={() => { setSelectedNode("composer"); setPanelOpen(true); }}
            />

            <WorkflowNode
              title="Response output"
              type="output"
              icon={<Wrench className="h-3.5 w-3.5" strokeWidth={1.8} />}
              description="Streams to client via SSE"
              status="pending"
              width={NODE_W}
              x={NODES.output.x}
              y={NODES.output.y}
              inputs={[{ id: "i5", label: "response", type: "data", connected: true }]}
              selected={selectedNode === "output"}
              onClick={() => { setSelectedNode("output"); setPanelOpen(true); }}
            />
          </WorkflowCanvas>
        </div>

        {/* config panel */}
        {panelOpen && (
          <WorkflowConfigPanel
            open={panelOpen}
            onClose={() => setPanelOpen(false)}
            nodeTitle="Composer agent"
            nodeType="agent"
            status="pending"
            description="Synthesises plan and search results into a response."
            tabs={["config", "inputs", "outputs"]}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            width={300}
          >
            <ConfigGroup title="Model">
              <div className="rounded-md border border-border-soft bg-surface-hover px-2.5 py-1.5 font-mono text-[11px] text-secondary">
                claude-sonnet-4-6
              </div>
            </ConfigGroup>
            <ConfigGroup title="Behaviour">
              <Field label="Streaming" status="default">
                <Toggle
                  checked={streamEnabled}
                  onCheckedChange={setStreamEnabled}
                  aria-label="Enable streaming"
                />
              </Field>
            </ConfigGroup>
            <ConfigGroup title="System prompt">
              <div className="rounded-md border border-border-soft bg-surface px-2.5 py-2 text-[11px] leading-[17px] text-secondary">
                You are a helpful assistant. Synthesise the plan and search results into a clear, concise response. Cite your sources.
              </div>
            </ConfigGroup>
          </WorkflowConfigPanel>
        )}
      </div>
    </DemoShell>
  );
}
