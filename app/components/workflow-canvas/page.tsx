"use client";

import * as React from "react";
import { Bot, Database, GitBranch, Plus, Webhook } from "lucide-react";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";
import { WorkflowNode } from "@/components/workflow/workflow-node";
import { WorkflowEdge } from "@/components/workflow/workflow-edge";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const LEGEND_DOT = "inline-block h-2 w-2 rounded-full";

// Node positions are in canvas pixel coordinates.
// Output ports sit on the right edge (x + width). Input ports sit on the left edge.
const NODE_W = 220;
const ROW = 110;
// All x + NODE_W stay within the ~928px demo canvas so no node is sheared
// at the right edge.
const TRIGGER_POS = { x: 36, y: 60 };
const QUEUE_POS = { x: 300, y: 60 };
const AGENT_POS = { x: 564, y: 60 };
const BRANCH_POS = { x: 400, y: 240 };
const NOTIFY_POS = { x: 690, y: 240 };

export default function Page() {
  const [selected, setSelected] = React.useState<string | null>("agent");
  const [emptyHasNode, setEmptyHasNode] = React.useState(false);

  return (
    <PlaygroundShell
      title="Workflow canvas"
      description="The surface workflow nodes live on. Dotted grid background, mini-map slot, controls slot, and a status strip that can host the braille-loader during compile."
      breadcrumb={[{ label: "Workflow canvas" }]}
    >
      <Section
        title="Interactive canvas with nodes, edges, and overlays"
        hint="ctrl/cmd-scroll or pinch to zoom, drag the background to pan; focus it for +/- , 0, and arrow keys"
      >
        <WorkflowCanvas
          height={520}
          interactive
          // Encloses every node so the built-in Fit button frames the graph.
          contentBounds={{ x: 36, y: 60, width: 874, height: 320 }}
          legend={
            <div className="flex items-center gap-3 rounded-md border border-border-soft bg-surface/90 px-2.5 py-1.5 text-[11px] text-secondary shadow-sm backdrop-blur">
              <span className="flex items-center gap-1">
                <span className={`${LEGEND_DOT} bg-accent`} /> Trigger
              </span>
              <span className="flex items-center gap-1">
                <span className={`${LEGEND_DOT} bg-badge`} /> Data
              </span>
              <span className="flex items-center gap-1">
                <span className={`${LEGEND_DOT} bg-warning-fg`} /> Control
              </span>
              <span className="flex items-center gap-1">
                <span className={`${LEGEND_DOT} bg-danger-strong`} /> Error
              </span>
            </div>
          }
          minimap={
            <div className="relative h-[80px] w-[120px] rounded-sm bg-surface-muted/60">
              <span className="absolute left-[12%] top-[20%] h-2 w-3 rounded-sm bg-accent/70" />
              <span className="absolute left-[42%] top-[20%] h-2 w-3 rounded-sm bg-badge/70" />
              <span className="absolute left-[72%] top-[20%] h-2 w-3 rounded-sm bg-accent/70" />
              <span className="absolute left-[55%] top-[55%] h-2 w-3 rounded-sm bg-warning-fg/70" />
              <span className="absolute left-[80%] top-[55%] h-2 w-3 rounded-sm bg-danger-strong/70" />
            </div>
          }
          status={
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-success-strong" />
              Saved · 5 nodes · 4 edges
            </span>
          }
        >
          {/* Edges first so nodes paint over them. */}
          <WorkflowEdge
            from={{ x: TRIGGER_POS.x + NODE_W, y: TRIGGER_POS.y + 56 }}
            to={{ x: QUEUE_POS.x, y: QUEUE_POS.y + 56 }}
            tone="active"
            animated
          />
          <WorkflowEdge
            from={{ x: QUEUE_POS.x + NODE_W, y: QUEUE_POS.y + 56 }}
            to={{ x: AGENT_POS.x, y: AGENT_POS.y + 56 }}
            tone="active"
            label="rows"
          />
          <WorkflowEdge
            from={{ x: AGENT_POS.x + NODE_W / 2, y: AGENT_POS.y + 140 }}
            to={{ x: BRANCH_POS.x + NODE_W / 2, y: BRANCH_POS.y }}
            tone="idle"
            edgeStyle="dashed"
          />
          <WorkflowEdge
            from={{ x: BRANCH_POS.x + NODE_W, y: BRANCH_POS.y + 70 }}
            to={{ x: NOTIFY_POS.x, y: NOTIFY_POS.y + 70 }}
            tone="error"
            edgeStyle="dashed"
            label="on fail"
          />

          <WorkflowNode
            title="On schedule"
            type="trigger"
            icon={<Webhook className="h-3 w-3" strokeWidth={1.8} />}
            description="Every hour"
            status="success"
            x={TRIGGER_POS.x}
            y={TRIGGER_POS.y}
            outputs={[{ id: "out", label: "Tick", type: "trigger", connected: true }]}
            selected={selected === "trigger"}
            onClick={() => setSelected("trigger")}
          />
          <WorkflowNode
            title="Read mission queue"
            type="source"
            icon={<Database className="h-3 w-3" strokeWidth={1.8} />}
            description="postgres://ops/missions"
            status="running"
            x={QUEUE_POS.x}
            y={QUEUE_POS.y}
            inputs={[{ id: "in", label: "Tick", type: "trigger", connected: true }]}
            outputs={[{ id: "out", label: "Rows", type: "data", connected: true }]}
            selected={selected === "queue"}
            onClick={() => setSelected("queue")}
          />
          <WorkflowNode
            title="Plan & dispatch"
            type="agent"
            icon={<Bot className="h-3 w-3" strokeWidth={1.8} />}
            description="claude-opus-4-7"
            status="running"
            x={AGENT_POS.x}
            y={AGENT_POS.y}
            inputs={[{ id: "in", label: "Rows", type: "data", connected: true }]}
            outputs={[{ id: "out", label: "Dispatch", type: "control", connected: true }]}
            selected={selected === "agent"}
            onClick={() => setSelected("agent")}
          />
          <WorkflowNode
            title="Branch on priority"
            type="logic"
            icon={<GitBranch className="h-3 w-3" strokeWidth={1.8} />}
            x={BRANCH_POS.x}
            y={BRANCH_POS.y}
            inputs={[{ id: "in", label: "Job", type: "control", connected: true }]}
            outputs={[
              { id: "u", label: "Urgent", type: "control" },
              { id: "e", label: "Error", type: "error", connected: true },
            ]}
            selected={selected === "branch"}
            onClick={() => setSelected("branch")}
          />
          <WorkflowNode
            title="Notify oncall"
            type="effect"
            status="error"
            description="PagerDuty: ops-primary"
            x={NOTIFY_POS.x}
            y={NOTIFY_POS.y}
            inputs={[{ id: "in", label: "Reason", type: "error", connected: true }]}
            selected={selected === "notify"}
            onClick={() => setSelected("notify")}
          />
        </WorkflowCanvas>
      </Section>

      <Section title="Compile state" hint="Braille loader sits in the status slot while the canvas rebuilds">
        <WorkflowCanvas
          height={ROW * 3}
          status={
            <span className="inline-flex items-center gap-2">
              <BrailleLoader live aria-label="Compiling" />
              Compiling workflow · 3 of 5 nodes
            </span>
          }
        >
          <WorkflowNode
            title="On schedule"
            type="trigger"
            icon={<Webhook className="h-3 w-3" strokeWidth={1.8} />}
            x={36}
            y={36}
            outputs={[{ id: "out", label: "Tick", type: "trigger", connected: true }]}
          />
          <WorkflowNode
            title="Read mission queue"
            type="source"
            icon={<Database className="h-3 w-3" strokeWidth={1.8} />}
            x={320}
            y={36}
            inputs={[{ id: "in", label: "Tick", type: "trigger", connected: true }]}
            outputs={[{ id: "out", label: "Rows", type: "data" }]}
          />
          <WorkflowEdge
            from={{ x: 36 + NODE_W, y: 36 + 56 }}
            to={{ x: 320, y: 36 + 56 }}
            tone="active"
            animated
          />
        </WorkflowCanvas>
      </Section>

      <Section title="Empty canvas" hint="Click the button to create a first node in the centre">
        <WorkflowCanvas height={260}>
          {emptyHasNode ? (
            <WorkflowNode
              title="New node"
              type="agent"
              icon={<Bot className="h-3 w-3" strokeWidth={1.8} />}
              x={260 / 2 - NODE_W / 2 + 40}
              y={260 / 2 - 50}
              inputs={[{ id: "in", label: "Input", type: "data" }]}
              outputs={[{ id: "out", label: "Output", type: "data" }]}
              selected
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setEmptyHasNode(true)}
                className="flex h-[88px] w-[192px] flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border-default bg-transparent text-tertiary transition-colors duration-150 hover:border-icon hover:bg-surface-hover hover:text-secondary"
              >
                <Plus className="h-4 w-4" strokeWidth={1.8} />
                <span className="text-[12px] font-medium">Create node</span>
              </button>
            </div>
          )}
        </WorkflowCanvas>
      </Section>
    </PlaygroundShell>
  );
}
