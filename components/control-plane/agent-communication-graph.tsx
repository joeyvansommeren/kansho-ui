"use client";

import * as React from "react";
import { Bot, Database, ShieldCheck, User, Webhook } from "lucide-react";
import { edgeKey } from "@/lib/edge-key";
import { cn } from "@/lib/utils";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";
import { WorkflowNode } from "@/components/workflow/workflow-node";
import {
  WorkflowEdge,
  type WorkflowEdgeTone,
} from "@/components/workflow/workflow-edge";
import { Legend } from "@/components/ui/legend";

export interface CommunicationAgentNode {
  id: string;
  label: string;
  /** Role hint that drives the chip — orchestrator / agent / tool / human / source. */
  kind?: "orchestrator" | "agent" | "tool" | "human" | "source";
  status?: import("@/components/agent/status-pill").ToolStatus;
  x: number;
  y: number;
}

export interface CommunicationEdge {
  from: string;
  to: string;
  /** Label shown at the midpoint — typically the message kind. */
  label?: string;
  tone?: WorkflowEdgeTone;
  animated?: boolean;
  edgeStyle?: "solid" | "dashed";
}

export interface AgentCommunicationGraphProps {
  nodes: CommunicationAgentNode[];
  edges: CommunicationEdge[];
  height?: number;
  className?: string;
  legend?: React.ReactNode;
  status?: React.ReactNode;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

const NODE_W = 188;
const PORT_OFFSET_Y = 56;

const KIND_ICON = {
  orchestrator: ShieldCheck,
  agent: Bot,
  tool: Webhook,
  human: User,
  source: Database,
} as const;

export function AgentCommunicationGraph({
  nodes,
  edges,
  height = 460,
  className,
  legend,
  status,
  selectedId,
  onSelect,
}: AgentCommunicationGraphProps) {
  const byId = React.useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  return (
    <WorkflowCanvas
      height={height}
      className={className}
      legend={
        legend ?? (
          // Nodes encode kind by icon (not dot colour), so the legend keys on
          // the same icons — accent and badge were both #0090ff, two
          // indistinguishable swatches.
          <Legend
            items={[
              { id: "orchestrator", label: "Orchestrator", swatch: <ShieldCheck className="h-3 w-3 text-icon-muted" strokeWidth={1.8} aria-hidden="true" /> },
              { id: "agent", label: "Agent", swatch: <Bot className="h-3 w-3 text-icon-muted" strokeWidth={1.8} aria-hidden="true" /> },
              { id: "tool", label: "Tool", swatch: <Webhook className="h-3 w-3 text-icon-muted" strokeWidth={1.8} aria-hidden="true" /> },
              { id: "human", label: "Human", swatch: <User className="h-3 w-3 text-icon-muted" strokeWidth={1.8} aria-hidden="true" /> },
            ]}
          />
        )
      }
      status={status}
    >
      {edges.map((e) => {
        const f = byId.get(e.from);
        const t = byId.get(e.to);
        if (!f || !t) return null;
        return (
          <WorkflowEdge
            key={edgeKey(e)}
            from={{ x: f.x + NODE_W, y: f.y + PORT_OFFSET_Y }}
            to={{ x: t.x, y: t.y + PORT_OFFSET_Y }}
            tone={e.tone ?? "active"}
            edgeStyle={e.edgeStyle}
            animated={e.animated}
            label={e.label}
            ariaLabel={`${f.label} → ${t.label}${e.label ? ` (${e.label})` : ""}`}
          />
        );
      })}

      {nodes.map((n) => {
        const Icon = KIND_ICON[n.kind ?? "agent"];
        return (
          <WorkflowNode
            key={n.id}
            title={n.label}
            type={n.kind ?? "agent"}
            icon={<Icon className="h-3 w-3" strokeWidth={1.8} />}
            status={n.status}
            x={n.x}
            y={n.y}
            width={NODE_W}
            inputs={[{ id: "in", label: "in", type: "data", connected: true }]}
            outputs={[{ id: "out", label: "out", type: "data", connected: true }]}
            selected={selectedId === n.id}
            onClick={onSelect ? () => onSelect(n.id) : undefined}
          />
        );
      })}
    </WorkflowCanvas>
  );
}

// Static demo layout — hoisted to module scope so the arrays keep a stable
// identity across renders (they reference no component state).
const SAMPLE_NODES: CommunicationAgentNode[] = [
  { id: "orch", label: "Orchestrator", kind: "orchestrator", status: "running", x: 32, y: 180 },
  { id: "agent-1", label: "Plan & dispatch", kind: "agent", status: "running", x: 290, y: 60 },
  { id: "agent-2", label: "Audit log writer", kind: "agent", status: "success", x: 290, y: 300 },
  { id: "tool", label: "postgres.execute", kind: "tool", status: "success", x: 540, y: 180 },
  // x kept within the 928px demo canvas: 700 + NODE_W stays clear of the right edge.
  { id: "human", label: "Avery", kind: "human", status: "paused", x: 700, y: 60 },
];
const SAMPLE_EDGES: CommunicationEdge[] = [
  { from: "orch", to: "agent-1", label: "dispatch", tone: "active", animated: true },
  { from: "orch", to: "agent-2", label: "dispatch", tone: "idle", edgeStyle: "dashed" },
  { from: "agent-1", to: "tool", label: "exec", tone: "active" },
  { from: "agent-2", to: "tool", label: "exec", tone: "success" },
  { from: "agent-1", to: "human", label: "approval", tone: "warning", edgeStyle: "dashed" },
];

/** Helper for the demo route — wraps `AgentCommunicationGraph` with a static layout for 4 actors. */
export function CommunicationGraphSample({
  className,
}: {
  className?: string;
}) {
  const [selected, setSelected] = React.useState<string | null>("agent-1");
  return (
    <AgentCommunicationGraph
      nodes={SAMPLE_NODES}
      edges={SAMPLE_EDGES}
      height={420}
      selectedId={selected}
      onSelect={setSelected}
      className={cn(className)}
    />
  );
}
