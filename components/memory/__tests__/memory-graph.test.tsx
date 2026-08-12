import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  MemoryGraph,
  type MemoryGraphEdge,
  type MemoryGraphNode,
} from "@/components/memory/memory-graph";

const NODES: MemoryGraphNode[] = [
  { id: "a", label: "Avery", kind: "entity", x: 20, y: 20 },
  { id: "b", label: "Example Labs", kind: "entity", x: 400, y: 20 },
  { id: "c", label: "Standup", kind: "episodic", x: 220, y: 200, source: "raw/x.md" },
];

const EDGES: MemoryGraphEdge[] = [{ from: "a", to: "b", label: "works_at" }];

describe("MemoryGraph", () => {
  it("adopts the interactive canvas viewport (pan/zoom controls present)", () => {
    render(<MemoryGraph nodes={NODES} edges={EDGES} />);
    // The zoom cluster comes from the composed WorkflowCanvas — proof a node at
    // x=400 is reachable by pan/zoom rather than clipped.
    for (const name of ["Zoom in", "Zoom out", "Reset view", "Fit to view"]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("application", { name: "Workflow canvas" })).toBeInTheDocument();
  });

  it("still selects a node on click", () => {
    const onSelect = vi.fn();
    render(<MemoryGraph nodes={NODES} edges={EDGES} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Example Labs" }));
    expect(onSelect).toHaveBeenCalledWith("b");
  });

  it("renders read-only nodes without button semantics when selection is unavailable", () => {
    render(<MemoryGraph nodes={NODES} edges={EDGES} />);

    expect(screen.getByText("Example Labs")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Example Labs" }),
    ).not.toBeInTheDocument();
  });

  it("gives screen readers the edge topology as text", () => {
    render(<MemoryGraph nodes={NODES} edges={EDGES} />);
    expect(screen.getByText(/Avery works_at Example Labs/)).toBeInTheDocument();
  });
});
