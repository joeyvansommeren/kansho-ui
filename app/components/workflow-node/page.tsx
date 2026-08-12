"use client";

import * as React from "react";
import { Bot, Database, GitBranch, Webhook } from "lucide-react";
import { WorkflowNode } from "@/components/workflow/workflow-node";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";

export default function Page() {
  const [selected, setSelected] = React.useState<string | null>("agent");
  return (
    <PlaygroundShell
      title="Workflow node"
      description="The atomic building block of the workflow canvas. Carries title, type chip, status, and typed input/output ports."
      breadcrumb={[{ label: "Workflow node" }]}
    >
      <Section title="Type matrix" hint="Each node carries a type chip and IO ports">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <WorkflowNode
            title="On schedule"
            type="trigger"
            icon={<Webhook className="h-3 w-3" strokeWidth={1.8} />}
            description="Fires every hour on the hour"
            status="success"
            outputs={[
              { id: "out", label: "Tick", type: "trigger", connected: true },
            ]}
          />
          <WorkflowNode
            title="Read mission queue"
            type="source"
            icon={<Database className="h-3 w-3" strokeWidth={1.8} />}
            description="postgres://ops/missions"
            status="running"
            inputs={[{ id: "in", label: "Tick", type: "trigger", connected: true }]}
            outputs={[
              { id: "out", label: "Rows", type: "data", connected: true },
              { id: "err", label: "Error", type: "error" },
            ]}
          />
          <WorkflowNode
            title="Plan & dispatch"
            type="agent"
            icon={<Bot className="h-3 w-3" strokeWidth={1.8} />}
            description="claude-opus-4-7 · plan and route missions"
            status="paused"
            selected
            inputs={[
              { id: "in", label: "Rows", type: "data", connected: true },
            ]}
            outputs={[
              { id: "ok", label: "Dispatch", type: "control", connected: true },
              { id: "skip", label: "Skip", type: "control" },
            ]}
          />
        </div>
      </Section>

      <Section title="Selected vs default vs error">
        <StateGrid
          cols={3}
          items={[
            {
              label: "Default",
              node: (
                <WorkflowNode
                  title="Branch on priority"
                  type="logic"
                  icon={<GitBranch className="h-3 w-3" strokeWidth={1.8} />}
                  inputs={[{ id: "in", label: "Rows", type: "data", connected: true }]}
                  outputs={[
                    { id: "u", label: "Urgent", type: "control" },
                    { id: "n", label: "Normal", type: "control" },
                  ]}
                />
              ),
            },
            {
              label: "Selected",
              node: (
                <WorkflowNode
                  title="Plan & dispatch"
                  type="agent"
                  selected
                  icon={<Bot className="h-3 w-3" strokeWidth={1.8} />}
                  inputs={[{ id: "in", label: "Rows", type: "data", connected: true }]}
                  outputs={[{ id: "out", label: "Dispatch", type: "control", connected: true }]}
                />
              ),
            },
            {
              label: "Failed",
              node: (
                <WorkflowNode
                  title="Notify oncall"
                  type="effect"
                  status="error"
                  description="PagerDuty: ops-primary"
                  inputs={[{ id: "in", label: "Reason", type: "error", connected: true }]}
                />
              ),
            },
          ]}
        />
      </Section>

      <Section title="Clickable" hint="Click, or focus and press Enter, to select the node">
        <div className="flex flex-wrap gap-3">
          {[
            { id: "agent", title: "Plan & dispatch", type: "agent" },
            { id: "queue", title: "Read mission queue", type: "source" },
            { id: "branch", title: "Branch on priority", type: "logic" },
          ].map((n) => (
            <WorkflowNode
              key={n.id}
              title={n.title}
              type={n.type}
              selected={selected === n.id}
              onClick={() => setSelected(n.id)}
              inputs={[{ id: "in", label: "Input", type: "data" }]}
              outputs={[{ id: "out", label: "Output", type: "data" }]}
            />
          ))}
        </div>
      </Section>

      <Section
        title="Keyboard navigation in a canvas"
        hint="Tab into the nodes, then use arrow keys to move focus between them in document order and Enter to select. The focus ring and accessible name (label + status) come for free."
      >
        <WorkflowCanvas height={220}>
          <WorkflowNode
            x={24}
            y={24}
            width={180}
            title="On schedule"
            type="trigger"
            status="success"
            selected={selected === "k-trigger"}
            onClick={() => setSelected("k-trigger")}
          />
          <WorkflowNode
            x={240}
            y={24}
            width={180}
            title="Read mission queue"
            type="source"
            status="running"
            selected={selected === "k-source"}
            onClick={() => setSelected("k-source")}
          />
          <WorkflowNode
            x={132}
            y={120}
            width={180}
            title="Plan & dispatch"
            type="agent"
            status="paused"
            selected={selected === "k-agent"}
            onClick={() => setSelected("k-agent")}
          />
        </WorkflowCanvas>
      </Section>
    </PlaygroundShell>
  );
}
