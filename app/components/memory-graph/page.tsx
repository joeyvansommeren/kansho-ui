"use client";

import * as React from "react";
import {
  MemoryGraph,
  type MemoryGraphEdge,
  type MemoryGraphNode,
} from "@/components/memory/memory-graph";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

const NODES: MemoryGraphNode[] = [
  {
    id: "avery",
    label: "Avery",
    kind: "entity",
    x: 32,
    y: 150,
    detail: [
      { label: "Type", value: "Person" },
      { label: "Role", value: "Product designer" },
      { label: "Facts", value: "12" },
    ],
  },
  {
    id: "example-labs",
    label: "Example Labs",
    kind: "entity",
    x: 240,
    y: 40,
    detail: [
      { label: "Type", value: "Org" },
      { label: "Domain", value: "Device security" },
    ],
  },
  {
    id: "example-city",
    label: "Example City",
    kind: "entity",
    x: 240,
    y: 260,
    detail: [{ label: "Type", value: "Location" }],
  },
  {
    id: "ep-1",
    label: "Standup 05-12",
    kind: "episodic",
    x: 450,
    y: 150,
    detail: [{ label: "Turn", value: "R-1041" }],
    source: "raw/transcripts/standup-2026-05-12.md",
  },
];

const EDGES: MemoryGraphEdge[] = [
  { from: "avery", to: "example-labs", label: "works_at" },
  { from: "avery", to: "example-city", label: "lives_in" },
  { from: "avery", to: "ep-1", label: "mentioned_in" },
  { from: "example-labs", to: "ep-1", label: "discussed_in" },
];

export default function Page() {
  const [selected, setSelected] = React.useState<string | null>("avery");
  return (
    <PlaygroundShell
      title="Memory graph"
      description="A compact, presentational view of the memory graph — entity nodes, relationship edges, and episodic nodes that point back to raw sources. Not a layout engine; positions are supplied."
      breadcrumb={[{ label: "Memory graph" }]}
    >
      <Section
        title="Graph with selected-node details"
        hint="Ctrl/⌘-scroll or pinch to zoom, drag the background to pan, and use the zoom cluster (top-right) to fit or reset. Nodes are Tab-reachable and select on Enter."
      >
        <MemoryGraph
          nodes={NODES}
          edges={EDGES}
          selectedId={selected}
          onSelect={setSelected}
        />
      </Section>

      <Section
        title="Narrow viewport — 320px"
        hint="The rightmost node sits at x=450, past a 320px container. Fit-on-mount brings every node into view; panning and keyboard reach the rest — nothing is clipped away."
      >
        <div className="w-[320px] max-w-full">
          <MemoryGraph
            nodes={NODES}
            edges={EDGES}
            selectedId={selected}
            onSelect={setSelected}
            height={280}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
